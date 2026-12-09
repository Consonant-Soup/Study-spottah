'use client';

import { useRouter } from 'next/navigation';
import { Col, Container, Row } from 'react-bootstrap';
import type { Spot } from '@prisma/client';
import SpotsSection from '@/components/spots/SpotsSection';
import type { PublicScheduleMeeting, ScheduleMeeting } from '@/components/ScheduleInvitesPanel';
import ScheduleInvitesPanel from '@/components/ScheduleInvitesPanel';
import styles from './page.module.css';

type SchedulePageContentProps = {
  spots: Spot[];
  meetings: ScheduleMeeting[];
  publicMeetings: PublicScheduleMeeting[];
};

const SchedulePageContent = ({ spots, meetings, publicMeetings }: SchedulePageContentProps) => {
  const router = useRouter();

  // Used by both the map popup's "Schedule here" button and the list view.
  const handleSpotSelect = (spot: Spot) => {
    router.push(`/schedule/calendar?spot=${spot.id}`);
  };

  return (
    <main className={styles.page}>
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col lg={12}>
            <p className={styles.eyebrow}>Study groups</p>
            <h1 className={styles.heading}>Plan or join a study session</h1>
            <p className={styles.intro}>
              Choose a study spot, schedule a time, invite your group if you want to, and browse public sessions on campus.
            </p>
          </Col>
        </Row>
        <Row className="g-4 align-items-start">
          <Col lg={7}>
            <section aria-labelledby="plan-session-title">
              <div className={styles.sectionHeading}>
                <div>
                  <p className={styles.eyebrow}>Start a meeting</p>
                  <h2 id="plan-session-title">Choose a study spot</h2>
                </div>
              </div>
              <p className={styles.sectionIntro}>
                Click a map pin and press <strong>Schedule here</strong>, or switch to list view to choose by name.
              </p>
              {spots.length === 0 && (
                <p className={styles.sectionIntro} role="status">
                  No study spots are available to schedule yet. Spots appear here once an admin approves them.
                </p>
              )}
              {/* Scheduling only uses existing approved spots, so map clicks don't suggest new ones here. */}
              <SpotsSection
                spots={spots}
                onSpotSelect={handleSpotSelect}
                selectLabel="Schedule here"
              />
            </section>
          </Col>
          <Col lg={5}>
            <ScheduleInvitesPanel meetings={meetings} publicMeetings={publicMeetings} />
          </Col>
        </Row>
      </Container>
    </main>
  );
};

export default SchedulePageContent;
