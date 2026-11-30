'use server';

import { SpotCommentReaction, SpotStatus } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { auth } from '@/lib/auth';
import { getSpotCommentView, getUserName, type SpotCommentView } from '@/lib/spot-comments';
import { prisma } from '@/lib/prisma';

type ActionResult<T> = { data: T } | { error: string };
type UserReaction = 'like' | 'dislike';

async function getCurrentUser() {
  const session = await auth();
  if (!session?.user?.email) return null;

  return prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, email: true },
  });
}

export async function submitSpotComment(
  spotId: number,
  text: string,
): Promise<ActionResult<SpotCommentView>> {
  if (!Number.isInteger(spotId) || spotId < 1 || typeof text !== 'string') {
    return { error: 'Invalid comment details.' };
  }

  const trimmedText = text.trim();
  if (!trimmedText || trimmedText.length > 500) {
    return { error: 'Comments must contain 1 to 500 characters.' };
  }

  const user = await getCurrentUser();
  if (!user) return { error: 'Sign in to post a comment.' };

  const spot = await prisma.spot.findFirst({
    where: { id: spotId, status: SpotStatus.APPROVED },
    select: { id: true },
  });
  if (!spot) return { error: 'This study spot is not available for comments.' };

  const profile = await prisma.profile.findUnique({
    where: { uhemail: user.email },
    select: { username: true },
  });
  const comment = await prisma.spotComment.create({
    data: {
      spotId,
      authorUserId: user.id,
      userName: getUserName(profile?.username, user.email),
      text: trimmedText,
    },
  });

  revalidatePath('/spots/[slug]', 'page');
  return {
    data: getSpotCommentView({ ...comment, votes: [] }, user.id),
  };
}

export async function reactToSpotComment(
  commentId: number,
  reaction: UserReaction,
): Promise<ActionResult<SpotCommentView>> {
  if (!Number.isInteger(commentId) || commentId < 1 || !['like', 'dislike'].includes(reaction)) {
    return { error: 'Invalid reaction.' };
  }

  const user = await getCurrentUser();
  if (!user) return { error: 'Sign in to react to comments.' };

  const nextReaction =
    reaction === 'like' ? SpotCommentReaction.LIKE : SpotCommentReaction.DISLIKE;
  const result = await prisma.$transaction(async (transaction) => {
    const lockedComments = await transaction.$queryRaw<{ id: number }[]>`
      SELECT "id" FROM "SpotComment" WHERE "id" = ${commentId} FOR UPDATE
    `;
    if (lockedComments.length === 0) {
      return { ok: false as const, error: 'Comment not found.' };
    }

    const comment = await transaction.spotComment.findUnique({
      where: { id: commentId },
      select: { id: true, isPinned: true, authorUserId: true },
    });
    if (!comment) return { ok: false as const, error: 'Comment not found.' };
    if (!comment.isPinned && comment.authorUserId === user.id) {
      return { ok: false as const, error: 'You cannot react to your own comment.' };
    }

    const where = {
      commentId_userId: { commentId, userId: user.id },
    };
    const existingVote = await transaction.spotCommentVote.findUnique({ where });
    if (existingVote?.reaction === nextReaction) {
      await transaction.spotCommentVote.delete({ where });
      await transaction.spotComment.update({
        where: { id: commentId },
        data:
          nextReaction === SpotCommentReaction.LIKE
            ? { likes: { decrement: 1 } }
            : { dislikes: { decrement: 1 } },
      });
    } else {
      if (existingVote) {
        await transaction.spotCommentVote.update({
          where,
          data: { reaction: nextReaction },
        });
      } else {
        await transaction.spotCommentVote.create({
          data: { commentId, userId: user.id, reaction: nextReaction },
        });
      }

      await transaction.spotComment.update({
        where: { id: commentId },
        data: {
          likes: {
            increment: Number(nextReaction === SpotCommentReaction.LIKE)
              - Number(existingVote?.reaction === SpotCommentReaction.LIKE),
          },
          dislikes: {
            increment: Number(nextReaction === SpotCommentReaction.DISLIKE)
              - Number(existingVote?.reaction === SpotCommentReaction.DISLIKE),
          },
        },
      });
    }

    const updatedComment = await transaction.spotComment.findUnique({
      where: { id: commentId },
      include: {
        votes: {
          where: { userId: user.id },
          select: { reaction: true },
        },
      },
    });
    return updatedComment
      ? { ok: true as const, comment: updatedComment }
      : { ok: false as const, error: 'Comment not found.' };
  });

  if (!result.ok) return { error: result.error };
  revalidatePath('/spots/[slug]', 'page');
  return {
    data: getSpotCommentView(result.comment, user.id),
  };
}
