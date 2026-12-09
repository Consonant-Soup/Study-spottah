'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { listInviteableProfiles, lookupInviteeForMeeting, type InviteableProfile } from '@/app/schedule/actions';
import styles from './ScheduleInvitesForm.module.css';

export type MeetingInvitee = {
  username: string;
  name: string;
};

type ScheduleInvitesFormProps = {
  sessionDate: string;
  sessionTime: string;
  invitees: MeetingInvitee[];
  onInviteesChange: (invitees: MeetingInvitee[]) => void;
  onBack: () => void;
  onSend: () => void;
  isPending: boolean;
  error: string;
  isPublic: boolean;
  onPublicChange: (value: boolean) => void;
};

const ScheduleInvitesForm = ({
  sessionDate,
  sessionTime,
  invitees,
  onInviteesChange,
  onBack,
  onSend,
  isPending,
  error,
  isPublic,
  onPublicChange,
}: ScheduleInvitesFormProps) => {
  const [usernameInput, setUsernameInput] = useState('');
  const [addError, setAddError] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [availableUsers, setAvailableUsers] = useState<InviteableProfile[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoadingUsers(true);
      try {
        const result = await listInviteableProfiles();
        if (active) setAvailableUsers(result);
      } finally {
        if (active) setLoadingUsers(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const addInvitee = (invitee: MeetingInvitee) => {
    if (invitees.some((entry) => entry.username.toLowerCase() === invitee.username.toLowerCase())) {
      setAddError('That person is already on the invite list.');
      return;
    }
    onInviteesChange([...invitees, invitee]);
    setAddError('');
  };

  const handleAddInvitee = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const username = usernameInput.trim().replace(/^@/, '');
    if (!username) {
      setAddError('Enter a username to add.');
      return;
    }

    setAddError('');
    setIsAdding(true);
    try {
      const result = await lookupInviteeForMeeting(username);
      if (result.error || !result.invitee) {
        setAddError(result.error ?? 'That user could not be found.');
        return;
      }

      addInvitee(result.invitee);
      setUsernameInput('');
    } finally {
      setIsAdding(false);
    }
  };

  const visibleAvailableUsers = availableUsers.filter((profile) =>
    !invitees.some((invitee) => invitee.username.toLowerCase() === profile.username.toLowerCase()),
  );

  return (
    <section className={styles.card} aria-labelledby="guest-step-title">
      <div className={styles.cardHeader}>
        <div>
          <p className={styles.stepLabel}>STEP 2 OF 3</p>
          <h2 id="guest-step-title">Invite your study group</h2>
        </div>
        <p className={styles.helper}>{sessionDate} · {sessionTime}</p>
      </div>

      <form className={styles.usernameForm} onSubmit={handleAddInvitee}>
        <label htmlFor="username">Invitee username</label>
        <div className={styles.inputRow}>
          <input
            autoComplete="off"
            id="username"
            onChange={(event) => setUsernameInput(event.target.value)}
            placeholder="Enter a username"
            value={usernameInput}
          />
          <button
            className={styles.secondaryButton}
            disabled={isAdding || !usernameInput.trim()}
            type="submit"
          >
            {isAdding ? 'Checking...' : 'Add person'}
          </button>
        </div>
        <p className={styles.helper}>You can invite people, or skip this step and schedule a solo session.</p>
        {(addError || error) && <p className={styles.error} role="alert">{addError || error}</p>}
      </form>

      <label className={styles.publicToggle}>
        <input checked={isPublic} onChange={(event) => onPublicChange(event.target.checked)} type="checkbox" />
        <span>
          <strong>Make this session public</strong>
          <small>Other users can view it on the schedule page.</small>
        </span>
      </label>

      <div className={styles.browserBlock}>
        <div className={styles.browserHeader}>
          <strong>Campus users you can invite</strong>
          <small>{loadingUsers ? 'Loading...' : `${visibleAvailableUsers.length} available`}</small>
        </div>
        {loadingUsers ? (
          <p className={styles.helper}>Loading user list…</p>
        ) : visibleAvailableUsers.length === 0 ? (
          <p className={styles.helper}>No other profiles are available right now.</p>
        ) : (
          <ul className={styles.availableList} aria-label="Available users">
            {visibleAvailableUsers.map((profile) => (
              <li key={profile.username}>
                <div>
                  <strong>{profile.name}</strong>
                  <small>@{profile.username} · {profile.major}</small>
                </div>
                <button
                  className={styles.secondaryButton}
                  onClick={() => addInvitee({ username: profile.username, name: profile.name })}
                  type="button"
                >
                  Add
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {invitees.length > 0 && (
        <ul className={styles.usernameList} aria-label="Invited people">
          {invitees.map((invitee) => (
            <li key={invitee.username}>
              <span>{invitee.name} <small>@{invitee.username}</small></span>
              <button
                aria-label={`Remove @${invitee.username}`}
                className={styles.removeButton}
                onClick={() =>
                  onInviteesChange(invitees.filter((entry) => entry.username !== invitee.username))
                }
                type="button"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className={styles.cardFooter}>
        <button className={styles.textButton} onClick={onBack} type="button">Back to date</button>
        <button
          className={styles.primaryButton}
          disabled={isPending || isAdding}
          onClick={onSend}
          type="button"
        >
          {isPending ? 'Scheduling...' : 'Schedule session'}
        </button>
      </div>
    </section>
  );
};

export default ScheduleInvitesForm;
