import { Role, SpotCommentReaction } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export type SpotCommentView = {
  id: number;
  author: string;
  text: string;
  likes: number;
  dislikes: number;
  isPinned: boolean;
  isOwn: boolean;
  reaction: 'like' | 'dislike' | null;
  createdAt: string;
  timeLabel: string;
};

function getUserName(username: string | null | undefined, email: string): string {
  return username?.trim() || email.split('@')[0] || email;
}

export async function getSpotCommentViews(
  spotId: number,
  userEmail?: string | null,
): Promise<SpotCommentView[]> {
  const [admin, currentUser] = await Promise.all([
    prisma.user.findFirst({
      where: { role: Role.ADMIN },
      orderBy: { id: 'asc' },
      select: { id: true, email: true },
    }),
    userEmail
      ? prisma.user.findUnique({
          where: { email: userEmail },
          select: { id: true },
        })
      : Promise.resolve(null),
  ]);

  const adminProfile = admin
    ? await prisma.profile.findUnique({
        where: { uhemail: admin.email },
        select: { username: true },
      })
    : null;
  const adminName = admin
    ? getUserName(adminProfile?.username, admin.email)
    : 'admin';
  const summaryKey = `spot-${spotId}`;

  await prisma.spotComment.upsert({
    where: { summaryKey },
    update: {},
    create: {
      spotId,
      authorUserId: admin?.id,
      userName: adminName,
      text: 'Overall feedback for this study spot.',
      isPinned: true,
      summaryKey,
    },
  });

  const comments = await prisma.spotComment.findMany({
    where: { spotId },
    orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
    include: {
      votes: {
        where: { userId: currentUser?.id ?? -1 },
        select: { reaction: true },
      },
    },
  });

  return comments.map((comment) =>
    getSpotCommentView(comment, currentUser?.id ?? -1),
  );
}

export function getSpotCommentView(
  comment: {
    id: number;
    userName: string;
    text: string | null;
    likes: number;
    dislikes: number;
    isPinned: boolean;
    authorUserId: number | null;
    createdAt: Date;
    votes: { reaction: SpotCommentReaction }[];
  },
  currentUserId: number,
): SpotCommentView {
  const vote = comment.votes[0]?.reaction;
  return {
    id: comment.id,
    author: comment.userName,
    text: comment.text ?? '',
    likes: comment.likes,
    dislikes: comment.dislikes,
    isPinned: comment.isPinned,
    isOwn: !comment.isPinned && comment.authorUserId === currentUserId,
    reaction:
      vote === SpotCommentReaction.LIKE
        ? 'like'
        : vote === SpotCommentReaction.DISLIKE
          ? 'dislike'
          : null,
    createdAt: comment.createdAt.toISOString(),
    timeLabel: new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Pacific/Honolulu',
    }).format(comment.createdAt),
  };
}

export { getUserName };
