import React, { useEffect, useRef, useState } from "react";
import { getAdminCourses, AdminCourse } from "../services/adminCourses";
import {
  getAdminCourseSessions,
  AdminCourseSession,
} from "../services/adminCourseSessions";
import {
  createInvitation,
  CreateInvitationData,
  InvitationSummary,
} from "../services/admin";

function formatSessionDate(startsAt: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/London",
  }).format(new Date(startsAt));
}

const CreateInvitation: React.FC = () => {
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [courseSlug, setCourseSlug] = useState("");
  const [step, setStep] = useState(1);
  const [language, setLanguage] = useState<"en" | "pl">("en");
  const [bookingMode, setBookingMode] = useState<
    "student_selects" | "admin_selected" | "general"
  >("student_selects");
  const [sessions, setSessions] = useState<AdminCourseSession[]>([]);
  const [sessionId, setSessionId] = useState("");
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [sessionError, setSessionError] = useState("");
  const [expiresInDays, setExpiresInDays] = useState(14);
  const invitationKeyRef = useRef<string | null>(null);
  const previousInvitationDataRef = useRef<CreateInvitationData | null>(null);
  const [generatedLink, setGeneratedLink] = useState("");
  const [invitationError, setInvitationError] = useState("");
  const [creatingInvitation, setCreatingInvitation] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const [invitationSummary, setInvitationSummary] =
    useState<InvitationSummary | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadCourses() {
      try {
        const data = await getAdminCourses();

        if (!ignore) {
          setCourses(data);
        }
      } catch {
        if (!ignore) {
          setError("Could not load courses. Please try again later.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadCourses();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (bookingMode !== "admin_selected" || !courseSlug) {
      setSessions([]);
      setSessionId("");
      setSessionError("");
      setLoadingSessions(false);
      return;
    }

    let ignore = false;

    async function loadSessions() {
      setLoadingSessions(true);
      setSessionError("");
      setSessionId("");

      try {
        const data = await getAdminCourseSessions(courseSlug);

        if (!ignore) {
          setSessions(data);
        }
      } catch {
        if (!ignore) {
          setSessionError("Could not load course sessions. Please try again.");
          setSessions([]);
        }
      } finally {
        if (!ignore) {
          setLoadingSessions(false);
        }
      }
    }

    loadSessions();

    return () => {
      ignore = true;
    };
  }, [bookingMode, courseSlug]);

  async function handleCreateInvitation() {
    const invitationData: CreateInvitationData = {
      expiresInDays: expiresInDays,
      oneTime: true,
      courseSlug: courseSlug,
      language: language,
      bookingMode: bookingMode,
      sessionId: bookingMode === "admin_selected" ? sessionId : null,
      source: "manual",
    };
    const invitationDataChanged =
      JSON.stringify(previousInvitationDataRef.current) !==
      JSON.stringify(invitationData);

    if (invitationKeyRef.current === null || invitationDataChanged) {
      invitationKeyRef.current = crypto.randomUUID();
    }
    previousInvitationDataRef.current = invitationData;

    const idempotencyKey = invitationKeyRef.current;
    try {
      setInvitationError("");
      setCreatingInvitation(true);
      const result = await createInvitation(invitationData, idempotencyKey);
      setGeneratedLink(result.link);
      setInvitationSummary(result.invitation);
      setStep(3);
    } catch {
      setInvitationError(
        "Could not create the invitation link. Please try again.",
      );
      setGeneratedLink("");
    } finally {
      setCreatingInvitation(false);
    }
  }

  async function handleCopyLink() {
    try {
      setCopyError("");
      await navigator.clipboard.writeText(generatedLink);
      setCopied(true);
    } catch {
      setCopied(false);
      setCopyError("Could not copy the link. Please copy it manually.");
    }
  }

  function handleNewInvitation() {
    setGeneratedLink("");
    setStep(1);
    setLanguage("en");
    setBookingMode("student_selects");
    setExpiresInDays(14);
    setCourseSlug("");
    setSessionId("");
    setCopied(false);
    setCopyError("");
    setInvitationError("");
    invitationKeyRef.current = null;
    previousInvitationDataRef.current = null;
    setInvitationSummary(null);
  }

  const selectedSession = sessions.find(
    (session) => session.id === invitationSummary?.sessionId,
  );

  return (
    <section aria-labelledby="create-invitation-title">
      <h1 id="create-invitation-title">Create invitation</h1>

      <ol className="invitation-steps" aria-label="Invitation progress">
        <li className={step === 1 ? "is-active" : "is-complete"}>1. Course</li>
        <li
          className={step === 2 ? "is-active" : step === 3 ? "is-complete" : ""}
        >
          2. Settings
        </li>
        <li className={step === 3 ? "is-active" : ""}>3. Ready link</li>
      </ol>

      {loading && <p role="status">Loading courses...</p>}
      {error && <p role="alert">{error}</p>}

      {step === 1 &&
        !loading &&
        !error &&
        (courses.length === 0 ? (
          <p>No active courses available.</p>
        ) : (
          <fieldset className="invitation-course-fieldset">
            <legend>Choose a course</legend>

            <input
              type="search"
              className="invitation-course-search"
              placeholder="Search courses — coming soon"
              aria-label="Search courses — coming soon"
              disabled
            />

            <div className="invitation-course-grid">
              {courses.map((course) => (
                <label
                  key={course.id}
                  className={`invitation-course-card${
                    courseSlug === course.slug ? " is-selected" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="courseSlug"
                    value={course.slug}
                    checked={courseSlug === course.slug}
                    onChange={(event) => setCourseSlug(event.target.value)}
                  />

                  <span className="invitation-course-card-content">
                    <strong>{course.translations.en.name}</strong>
                    <span>{course.price.formatted}</span>
                    <small>{course.translations.en.duration}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}

      {step === 1 && !loading && !error && courses.length > 0 && (
        <div className="invitation-actions">
          <button
            type="button"
            disabled={!courseSlug}
            onClick={() => setStep(2)}
          >
            Next
          </button>
        </div>
      )}

      {step === 2 && (
        <section
          className="invitation-settings"
          aria-labelledby="invitation-settings-title"
        >
          <h2 id="invitation-settings-title">Invitation settings</h2>
          <fieldset className="invitation-setting-group">
            <legend>Form language</legend>
            <label className="invitation-option">
              <input
                type="radio"
                name="language"
                value="en"
                checked={language === "en"}
                onChange={() => setLanguage("en")}
              />
              <span>English</span>
            </label>
            <label className="invitation-option">
              <input
                type="radio"
                name="language"
                value="pl"
                checked={language === "pl"}
                onChange={() => setLanguage("pl")}
              />
              <span>Polish</span>
            </label>
          </fieldset>

          <fieldset className="invitation-setting-group">
            <legend>Booking method</legend>
            <label className="invitation-option">
              <input
                type="radio"
                name="bookingMode"
                value="student_selects"
                checked={bookingMode === "student_selects"}
                onChange={() => setBookingMode("student_selects")}
              />
              <span>
                <strong>Student selects a date</strong>
                <small>The student will choose from available sessions.</small>
              </span>
            </label>

            <label className="invitation-option">
              <input
                type="radio"
                name="bookingMode"
                value="admin_selected"
                checked={bookingMode === "admin_selected"}
                onChange={() => setBookingMode("admin_selected")}
              />
              <span>
                <strong>Date arranged by administrator</strong>
                <small>A specific course session will be assigned.</small>
              </span>
            </label>

            <label className="invitation-option">
              <input
                type="radio"
                name="bookingMode"
                value="general"
                checked={bookingMode === "general"}
                onChange={() => setBookingMode("general")}
              />
              <span>
                <strong>General invitation</strong>
                <small>No course session is selected yet.</small>
              </span>
            </label>
          </fieldset>

          {bookingMode === "admin_selected" && (
            <fieldset className="invitation-setting-group">
              <legend>Course session</legend>

              {loadingSessions && <p role="status">Loading sessions...</p>}
              {sessionError && <p role="alert">{sessionError}</p>}

              {!loadingSessions && !sessionError && sessions.length === 0 && (
                <p>No future sessions are available for this course.</p>
              )}

              {!loadingSessions && !sessionError && sessions.length > 0 && (
                <div className="invitation-session-list">
                  {sessions.map((session) => {
                    const isFull = session.availablePlaces === 0;

                    return (
                      <label
                        key={session.id}
                        className={`invitation-session-option${
                          sessionId === session.id ? " is-selected" : ""
                        }${isFull ? " is-disabled" : ""}`}
                      >
                        <input
                          type="radio"
                          name="sessionId"
                          value={session.id}
                          checked={sessionId === session.id}
                          disabled={isFull}
                          onChange={(event) => setSessionId(event.target.value)}
                          required
                        />

                        <span>
                          <strong>{formatSessionDate(session.startsAt)}</strong>
                          <small>
                            {session.location} - {session.availablePlaces}{" "}
                            places available
                          </small>
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
              <div className="invitation-field"></div>
              <label htmlFor="invitation-expiry">Link validity</label>
              <input
                type="number"
                id="invitation-expiry"
                name="expiresInDays"
                value={expiresInDays}
                min={1}
                max={90}
                step={1}
                onChange={(event) =>
                  setExpiresInDays(Number(event.target.value))
                }
              />

              <small>The invitation link can be valid for 1 to 90 days.</small>
            </fieldset>
          )}

          <button type="button" onClick={() => setStep(1)}>
            Back
          </button>
          {invitationError && <p role="alert">{invitationError}</p>}
          <button
            type="button"
            disabled={
              (bookingMode === "admin_selected" && !sessionId) ||
              creatingInvitation
            }
            onClick={() => handleCreateInvitation()}
          >
            {creatingInvitation ? "Creating..." : "Create invitation"}
          </button>
        </section>
      )}
      {step === 3 && generatedLink && (
        <section className="invitation-ready" aria-labelledby="invitation-ready-title">
          <h2 id="invitation-ready-title">Invitation created successfully</h2>
          <dl className="invitation-ready-summary">
          {invitationSummary && (
            <>
              <dt>Course</dt>
              <dd>{invitationSummary.courseSnapshot.name}</dd>
              <dt>Form language</dt>
              <dd>{invitationSummary.language === "en" ? "English" : "Polish"}</dd>
              <dt>Expires on</dt>
              <dd>{formatSessionDate(invitationSummary.expiresAt)}</dd>
            </>
          )}
          {selectedSession && (
            <>
              <dt>Date</dt>
              <dd>{formatSessionDate(selectedSession.startsAt)}</dd>
              <dt>Location</dt>
              <dd>{selectedSession.location}</dd>
            </>
          )}
          </dl>
          <label className="invitation-ready-label" htmlFor="generated-invitation-link">
            Invitation link
          </label>
          <div className="invitation-ready-link">
            <input id="generated-invitation-link" value={generatedLink} readOnly />
            <button type="button" onClick={handleCopyLink} className="invitation-copy-button">
              {!copied ? "Copy link" : "Copied!"}
            </button>
          </div>
          {copyError && <p className="invitation-copy-error" role="alert">{copyError}</p>}
          <div className="invitation-actions">
            <button type="button" onClick={handleNewInvitation}>
              Create new invitation
            </button>
          </div>
        </section>
      )}
    </section>
  );
};

export default CreateInvitation;
