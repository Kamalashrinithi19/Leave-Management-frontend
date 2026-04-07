import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import FormInput from '../components/FormInput';
import LoadingSpinner from '../components/LoadingSpinner';
import PageHero from '../components/PageHero';
import StatusBadge from '../components/StatusBadge';
import TabSwitcher from '../components/TabSwitcher';
import Table from '../components/Table';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { calculateLeaveDays, formatDate, getInitialTab, getTodayDate, getViewTabs, isFutureOrToday } from '../utils/helpers';

function StudentDashboardPage() {
  const { user } = useAuth();
  const { getOwnLeaves, submitLeave, syncLeavesForUser, loading, getUserById } = useAppData();
  const [searchParams, setSearchParams] = useSearchParams();
  const [feedback, setFeedback] = useState('');
  const activeTab = getInitialTab(user.role, searchParams.get('tab'));
  const myLeaves = getOwnLeaves(user);
  const professor = getUserById(user.parentId);
  const hod = professor ? getUserById(professor.parentId) : null;

  useEffect(() => {
    syncLeavesForUser(user);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { startDate: '', endDate: '', reason: '' }
  });

  const startDate = watch('startDate');
  const endDate = watch('endDate');
  const calculatedDays = calculateLeaveDays(startDate, endDate);

  const stats = [
    { title: 'Total Requests', value: myLeaves.length, subtitle: 'Every leave request submitted from your student workspace.', accent: 'blue' },
    { title: 'Pending Review', value: myLeaves.filter((item) => item.overallStatus === 'Pending' || item.overallStatus === 'Forwarded').length, subtitle: 'Requests still moving through the department approval chain.', accent: 'amber' },
    { title: 'Approved', value: myLeaves.filter((item) => item.overallStatus === 'Approved').length, subtitle: 'Leave requests that have been accepted successfully.', accent: 'green' }
  ];

  const historyColumns = useMemo(() => [
    { header: 'Leave Window', render: (row) => `${formatDate(row.startDate)} - ${formatDate(row.endDate)}` },
    { header: 'Days', render: (row) => row.numberOfDays },
    { header: 'Reason', render: (row) => <p className="record-copy">{row.reason}</p> },
    { header: 'Status', render: (row) => <StatusBadge status={row.overallStatus} /> },
    { header: 'Current Approver', render: (row) => row.currentApproverName || 'Finalized' }
  ], []);

  const onSubmit = async (values) => {
    setFeedback('');
    if (!isFutureOrToday(values.startDate) || !isFutureOrToday(values.endDate)) {
      setFeedback('Leave dates must be today or later.');
      return;
    }
    if (!calculatedDays) {
      setFeedback('Please choose a valid leave range.');
      return;
    }
    await submitLeave(user, { ...values, numberOfDays: calculatedDays });
    setFeedback('Leave request submitted successfully.');
    reset({ startDate: '', endDate: '', reason: '' });
    setSearchParams({ tab: 'history' });
  };

  return (
    <section className="dashboard-stack">
      <PageHero eyebrow="Student Workspace" title={`Hello, ${user.name}`} description="Track leave applications, review live status updates, and keep every request neatly documented in one calm dashboard." accent="violet">
        <div className="highlight-block">
          <p className="highlight-block__eyebrow">Reporting Chain</p>
          <p className="highlight-block__value hero-value">{professor?.name || 'Assigned Professor'}</p>
          <p className="highlight-block__copy">HOD: {hod?.name || 'Department leadership pending'}</p>
        </div>
      </PageHero>

      <div className="stat-grid">{stats.map((item) => <Card key={item.title} {...item} />)}</div>
      <TabSwitcher tabs={getViewTabs(user.role)} activeTab={activeTab} onChange={(tab) => setSearchParams({ tab })} />

      {activeTab === 'overview' ? (
        <div className="section-grid section-grid--two">
          <section className="panel">
            <h3 className="panel__title">Recent activity</h3>
            <p className="panel__copy">Your latest requests and their current decision stage appear here.</p>
            <div className="section-stack">
              {myLeaves.slice(0, 3).map((item) => (
                <article key={item.id} className="note-card">
                  <div className="note-card__head">
                    <p className="record-title">{formatDate(item.startDate)} - {formatDate(item.endDate)}</p>
                    <StatusBadge status={item.overallStatus} />
                  </div>
                  <p className="record-copy">{item.reason}</p>
                </article>
              ))}
              {!myLeaves.length ? <EmptyState title="No leave requests yet" description="Your applications will appear here as soon as you submit your first request." /> : null}
            </div>
          </section>

          <section className="panel">
            <h3 className="panel__title">How approval works</h3>
            <p className="panel__copy">Each request moves through your academic reporting chain with clear accountability.</p>
            <div className="section-stack">
              {['Student submits request', 'Professor reviews first', 'HOD reviews if forwarded', 'Principal reviews if escalated further'].map((step, index) => (
                <div key={step} className="timeline-step">
                  <div className="timeline-step__index">{index + 1}</div>
                  <p className="timeline-step__copy">{step}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {activeTab === 'apply' ? (
        <div className="section-grid section-grid--two">
          <section className="panel">
            <p className="panel__eyebrow">Apply for Leave</p>
            <h3 className="panel__title">Create a leave request</h3>
            <form className="section-stack" onSubmit={handleSubmit(onSubmit)}>
              <div className="info-grid">
                <FormInput label="Start Date" name="startDate" type="date" min={getTodayDate()} register={register} rules={{ required: 'Start date is required' }} errors={errors} />
                <FormInput label="End Date" name="endDate" type="date" min={startDate || getTodayDate()} register={register} rules={{ required: 'End date is required' }} errors={errors} />
              </div>
              <div className="soft-info-card">
                <p className="soft-info-card__label">Number of Days</p>
                <p className="soft-info-card__value">{calculatedDays || 0}</p>
                <p className="soft-info-card__copy">Calculated automatically from your selected date range.</p>
              </div>
              <FormInput label="Reason" name="reason" type="textarea" placeholder="Explain the leave request clearly" register={register} rules={{ required: 'Reason is required' }} errors={errors} />
              {feedback ? <p className={feedback.includes('successfully') ? 'success-message' : 'error-message'}>{feedback}</p> : null}
              <button type="submit" disabled={isSubmitting} className="button button--primary">{isSubmitting ? 'Submitting...' : 'Submit Leave Request'}</button>
            </form>
          </section>

          <section className="panel">
            <h3 className="panel__title">Before you submit</h3>
            <div className="section-stack">
              <div className="note-card"><p className="record-title">Choose a clear date range</p><p className="record-copy">Start and end dates should reflect the exact leave period to keep approvals accurate.</p></div>
              <div className="note-card"><p className="record-title">Write a useful reason</p><p className="record-copy">A short but specific note helps staff review your request faster.</p></div>
              <div className="note-card"><p className="record-title">Track updates in status</p><p className="record-copy">Use the Leave Status tab to see approvals, rejections, or forwarded movement.</p></div>
            </div>
          </section>
        </div>
      ) : null}

      {activeTab === 'history' ? (
        <section className="panel">
          <div className="panel__header-row">
            <div>
              <h3 className="panel__title">Leave status</h3>
              <p className="panel__copy">A complete view of your leave windows, days, status, and current approver.</p>
            </div>
            {loading ? <LoadingSpinner label="Refreshing leave status" /> : null}
          </div>
          {myLeaves.length ? <Table columns={historyColumns} data={myLeaves} emptyMessage="No leave history available." /> : <EmptyState title="No leave history yet" description="Submit a leave request to begin tracking approvals here." />}
        </section>
      ) : null}
    </section>
  );
}

export default StudentDashboardPage;
