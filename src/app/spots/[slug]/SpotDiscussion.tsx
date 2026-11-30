'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { ThumbsDown, ThumbsUp } from 'lucide-react';
import type { SpotCommentView } from '@/lib/spot-comments';
import { reactToSpotComment, submitSpotComment } from './actions';
import styles from './SpotDiscussion.module.css';

type CommentReaction = 'like' | 'dislike';

type SpotDiscussionProps = {
  spotId: number;
  initialComments: SpotCommentView[];
};

function sortComments(comments: SpotCommentView[]): SpotCommentView[] {
  return [...comments].sort(
    (first, second) =>
      Number(second.isPinned) - Number(first.isPinned)
      || Date.parse(second.createdAt) - Date.parse(first.createdAt)
      || second.id - first.id,
  );
}

export default function SpotDiscussion({ spotId, initialComments }: SpotDiscussionProps) {
  const { data: session, status } = useSession();
  const [comments, setComments] = useState(initialComments);
  const [draft, setDraft] = useState('');
  const [message, setMessage] = useState('');
  const [pending, startTransition] = useTransition();
  const isAuthenticated = status === 'authenticated' && Boolean(session?.user?.email);

  function addComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();

    if (!isAuthenticated || !text || pending) return;

    startTransition(async () => {
      const result = await submitSpotComment(spotId, text);
      if ('error' in result) {
        setMessage(result.error);
        return;
      }

      setComments((currentComments) => sortComments([...currentComments, result.data]));
      setDraft('');
      setMessage('');
    });
  }

  function setReaction(commentId: number, reaction: CommentReaction) {
    if (!isAuthenticated || pending) return;

    startTransition(async () => {
      const result = await reactToSpotComment(commentId, reaction);
      if ('error' in result) {
        setMessage(result.error);
        return;
      }

      setComments((currentComments) =>
        currentComments.map((comment) =>
          comment.id === commentId ? result.data : comment,
        ),
      );
      setMessage('');
    });
  }

  return (
    <section className={styles.discussion} aria-labelledby="spot-comments-title">
      <header className={styles.heading}>
        <p className={styles.eyebrow}>Campus notes</p>
        <h2 id="spot-comments-title">Comments</h2>
        <p>Share a quick update about studying here.</p>
      </header>

      {isAuthenticated ? (
        <form className={styles.form} onSubmit={addComment}>
          <label htmlFor="spot-comment">Leave a comment</label>
          <textarea
            id="spot-comment"
            className={styles.textarea}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={500}
            rows={4}
            placeholder="How is this spot today?"
          />
          <div className={styles.formFooter}>
            <span className={styles.note}>{draft.length}/500 characters</span>
            <button
              className={styles.submit}
              type="submit"
              disabled={!draft.trim() || pending}
            >
              {pending ? 'Saving...' : 'Post comment'}
            </button>
          </div>
        </form>
      ) : (
        <p className={styles.signInNotice} role="status">
          {status === 'loading' ? (
            'Checking sign-in status...'
          ) : (
            <>
              <Link href="/auth/signin">Sign in</Link> to leave a comment or react to one.
            </>
          )}
        </p>
      )}

      {message && <p className={styles.actionMessage} role="status">{message}</p>}

      <div className={styles.comments}>
        {comments.map((comment) => (
          <article
            className={`${styles.comment} ${comment.isPinned ? styles.pinnedComment : ''}`}
            key={comment.id}
          >
            <header className={styles.commentHeader}>
              <strong>{comment.author}</strong>
              {comment.isPinned && <span className={styles.pinnedLabel}>Pinned spot summary</span>}
              <time dateTime={comment.createdAt}>{comment.timeLabel}</time>
            </header>
            {comment.text && <p className={styles.commentText}>{comment.text}</p>}
            <div className={styles.reactions} aria-label={`Reactions to ${comment.author}'s comment`}>
              {comment.isOwn ? (
                <span className={styles.ownComment}>Your comment</span>
              ) : (
                <>
                  <button
                    className={styles.reactionButton}
                    type="button"
                    aria-label={`Like comment (${comment.likes})`}
                    aria-pressed={comment.reaction === 'like'}
                    disabled={!isAuthenticated || pending}
                    onClick={() => setReaction(comment.id, 'like')}
                  >
                    <ThumbsUp size={16} aria-hidden="true" />
                    <span>{comment.likes}</span>
                  </button>
                  <button
                    className={styles.reactionButton}
                    type="button"
                    aria-label={`Dislike comment (${comment.dislikes})`}
                    aria-pressed={comment.reaction === 'dislike'}
                    disabled={!isAuthenticated || pending}
                    onClick={() => setReaction(comment.id, 'dislike')}
                  >
                    <ThumbsDown size={16} aria-hidden="true" />
                    <span>{comment.dislikes}</span>
                  </button>
                </>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
