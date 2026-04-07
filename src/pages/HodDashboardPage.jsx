import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import FormInput from '../components/FormInput';
import LeaveRequestBoard from '../components/LeaveRequestBoard';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import PageHero from '../components/PageHero';
import StatusBadge from '../components/StatusBadge';
import TabSwitcher from '../components/TabSwitcher';
import Table from '../components/Table';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { ROLES } from '../utils/constants';
import { calculateLeaveDays, formatDate, getInitialTab, getTodayDate, getViewTabs } from '../utils/helpers';

function HodDashboardPage() {
  const { user } = useAuth();
  const { addUser, removeUser, getInboxForUser, getTeamForUser, getForwardTargetLabel, updateLeaveWorkflow, loading, getOwnLeaves, syncLeavesForUser, syncManagedUsersForUser, submitLeave, getUserById } = useAppData();
  const [searchParams, setSearchParams] = useSearchParams();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState('');
  const activeTab = getInitialTab(user.role, searchParams.get('tab'));
  const principal = getUserById(user.parentId);
  const professors = getTeamForUser(user);
  const inbox = getInboxForUser(user);
  const myLeaves = getOwnLeaves(user);

  useEffect(() => {
    syncLeavesForUser(user);
    syncManagedUsersForUser(user);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  const addForm = useForm({ defaultValues: { name: '', password: '' } });
  const leaveForm = useForm({ defaultValues: { startDate: '', endDate: '', reason: '' } });
  const leaveDays = calculateLeaveDays(leaveForm.watch('startDate'), leaveForm.watch('endDate'));

  const stats = [
    { title: 'Department', value: user.department, subtitle: 'Your department remains the primary lens for people management and approvals.', accent: 'green' },
    { title: 'Professors', value: professors.length, subtitle: 'Faculty accounts reporting directly to this HOD workspace.', accent: 'blue' },
    { title: 'Approval Queue', value: inbox.length, subtitle: 'Professor requests and forwarded cases currently waiting here.', accent: 'amber' }
  ];

  const teamColumns = useMemo(() => [
    { header: 'Name', accessor: 'name' },
    { header: 'Email', accessor: 'email' },
    { header: 'Department', accessor: 'department' },
    { header: 'Action', render: (row) => <button type="button" className="button button--danger" onClick={() => setDeleteTarget(row)}>Delete</button> }
  ], []);

  const leaveColumns = useMemo(() => [
    { header: 'Leave Window', render: (row) => `${formatDate(row.startDate)} - ${formatDate(row.endDate)}` },
    { header: 'Days', render: (row) => row.numberOfDays },
    { header: 'Reason', render: (row) => <p className="record-copy">{row.reason}</p> },
    { header: 'Status', render: (row) => <StatusBadge status={row.overallStatus} /> },
    { header: 'Current Approver', render: (row) => row.currentApproverName || 'Finalized' }
  ], []);

  const onAddProfessor = async (values) => {
    await addUser(ROLES.PROFESSOR, values, user);
    addForm.reset({ name: '', password: '' });
    setSearchParams({ tab: 'team' });
  };

  const onApplyLeave = async (values) => {
    setFeedback('');
    if (!leaveDays) {
      setFeedback('Please select a valid leave range.');
      return;
    }
    await submitLeave(user, { ...values, numberOfDays: leaveDays });
    setFeedback('Leave request submitted successfully.');
    leaveForm.reset({ startDate: '', endDate: '', reason: '' });
    setSearchParams({ tab: 'history' });
  };

  return (
    <section className="dashboard-stack">
      <PageHero eyebrow="HOD Workspace" title={user.name} description="Oversee your department, manage professors, submit your own leave, and review escalated requests with clear institutional context." accent="green">
        <div className="highlight-block">
          <p className="highlight-block__eyebrow">Reporting To</p>
          <p className="highlight-block__value hero-value">{principal?.name || 'Principal'}</p>
          <p className="highlight-block__copy">Department oversight and final academic escalation support.</p>
        </div>
      </PageHero>

      <div className="stat-grid">{stats.map((item) => <Card key={item.title} {...item} />)}</div>
      <TabSwitcher tabs={getViewTabs(user.role)} activeTab={activeTab} onChange={(tab) => setSearchParams({ tab })} />

      {activeTab === 'overview' ? (
        <div className="section-grid section-grid--two">
          <section className="panel">
            <h3 className="panel__title">Department approval queue</h3>
            <p className="panel__copy">Professor requests and escalated leave cases appear here first for fast review.</p>
            <div className="section-stack">
              {inbox.slice(0, 3).map((item) => (
                <article key={item.id} className="note-card">
                  <div className="note-card__head">
                    <div>
                      <p className="record-title">{item.requesterName}</p>
                      <p className="record-meta">{item.requesterDepartment}</p>
                    </div>
                    <StatusBadge status={item.overallStatus} />
                  </div>
                  <p className="record-copy">{item.reason}</p>
                </article>
              ))}
              {!inbox.length ? <EmptyState title="No pending approvals" description="Requests awaiting HOD review will appear here." /> : null}
            </div>
          </section>
          <section className="panel">
            <h3 className="panel__title">Professor roster</h3>
            <p className="panel__copy">A clean view of faculty members attached to your department.</p>
            <Table columns={teamColumns} data={professors} emptyMessage="No professors available." />
          </section>
        </div>
      ) : null}

      {activeTab === 'apply' ? (
        <div className="section-grid section-grid--two">
          <section className="panel">
            <p className="panel__eyebrow">Apply for Leave</p>
            <h3 className="panel__title">Submit your own leave request</h3>
            <form className="section-stack" onSubmit={leaveForm.handleSubmit(onApplyLeave)}>
              <div className="info-grid">
                <FormInput label="Start Date" name="startDate" type="date" min={getTodayDate()} register={leaveForm.register} rules={{ required: 'Start date is required' }} errors={leaveForm.formState.errors} />
                <FormInput label="End Date" name="endDate" type="date" min={leaveForm.watch('startDate') || getTodayDate()} register={leaveForm.register} rules={{ required: 'End date is required' }} errors={leaveForm.formState.errors} />
              </div>
              <div className="soft-info-card">
                <p className="soft-info-card__label">Calculated Days</p>
                <p className="soft-info-card__value">{leaveDays || 0}</p>
                <p className="soft-info-card__copy">Your leave duration is calculated automatically from the selected range.</p>
              </div>
              <FormInput label="Reason" name="reason" type="textarea" placeholder="Briefly explain the request" register={leaveForm.register} rules={{ required: 'Reason is required' }} errors={leaveForm.formState.errors} />
              {feedback ? <p className={feedback.includes('successfully') ? 'success-message' : 'error-message'}>{feedback}</p> : null}
              <button type="submit" disabled={leaveForm.formState.isSubmitting} className="button button--primary">{leaveForm.formState.isSubmitting ? 'Submitting...' : 'Submit Leave'}</button>
            </form>
          </section>
          <section className="panel">
            <h3 className="panel__title">Review path</h3>
            <div className="section-stack">
              <div className="note-card"><p className="record-title">Direct reviewer</p><p className="record-copy">Your leave goes directly to the Principal for review.</p></div>
              <div className="note-card"><p className="record-title">Department continuity</p><p className="record-copy">Submitting clear notes helps maintain smoother department scheduling while you are away.</p></div>
            </div>
          </section>
        </div>
      ) : null}

      {activeTab === 'history' ? (
        <section className="panel">
          <div className="panel__header-row">
            <div>
              <h3 className="panel__title">My leave status</h3>
              <p className="panel__copy">See every leave request submitted by you and its latest decision state.</p>
            </div>
            {loading ? <LoadingSpinner label="Refreshing leave status" /> : null}
          </div>
          {myLeaves.length ? <Table columns={leaveColumns} data={myLeaves} emptyMessage="No leave requests found." /> : <EmptyState title="No leave requests yet" description="Your personal leave submissions will appear here." />}
        </section>
      ) : null}

      {activeTab === 'team' ? (
        <div className="section-grid section-grid--two">
          <section className="panel">
            <p className="panel__eyebrow">Create Professor Account</p>
            <h3 className="panel__title">Add a professor</h3>
            <form className="section-stack" onSubmit={addForm.handleSubmit(onAddProfessor)}>
              <FormInput label="Full Name" name="name" placeholder="Prof. Ananya Das" register={addForm.register} rules={{ required: 'Name is required' }} errors={addForm.formState.errors} />
              <div className="form-field"><span className="form-field__label">Department</span><input className="form-field__control" value={user.department} disabled readOnly /><span className="form-field__description">Professors created here remain inside your department.</span></div>
              <FormInput label="Temporary Password" name="password" type="password" placeholder="Create a password" register={addForm.register} rules={{ required: 'Password is required' }} errors={addForm.formState.errors} />
              <p className="form-field__description">Institutional email will be generated automatically as name.department@college.com.</p>
              <button type="submit" disabled={addForm.formState.isSubmitting} className="button button--primary">{addForm.formState.isSubmitting ? 'Creating...' : 'Create Professor'}</button>
            </form>
          </section>
          <section className="panel">
            <Table columns={teamColumns} data={professors} emptyMessage="No professors added yet." />
          </section>
        </div>
      ) : null}

      {activeTab === 'requests' ? <LeaveRequestBoard requests={inbox} actor={user} onAction={updateLeaveWorkflow} getForwardTargetLabel={getForwardTargetLabel} emptyTitle="No requests to review" emptyDescription="Professor leave requests and forwarded cases will appear here." /> : null}

      <Modal isOpen={Boolean(deleteTarget)} title="Remove Professor" onClose={() => setDeleteTarget(null)} onConfirm={async () => { await removeUser(ROLES.PROFESSOR, deleteTarget.id); setDeleteTarget(null); }} confirmText="Delete">
        This will remove <strong>{deleteTarget?.name}</strong> from your department roster.
      </Modal>
    </section>
  );
}

export default HodDashboardPage;
