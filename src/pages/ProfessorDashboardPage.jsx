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

function ProfessorDashboardPage() {
  const { user } = useAuth();
  const { addUser, removeUser, getInboxForUser, getTeamForUser, getForwardTargetLabel, updateLeaveWorkflow, loading, getOwnLeaves, syncLeavesForUser, syncManagedUsersForUser, submitLeave, getUserById } = useAppData();
  const [searchParams, setSearchParams] = useSearchParams();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState('');
  const activeTab = getInitialTab(user.role, searchParams.get('tab'));
  const students = getTeamForUser(user);
  const inbox = getInboxForUser(user);
  const myLeaves = getOwnLeaves(user);
  const hod = getUserById(user.parentId);

  useEffect(() => {
    syncLeavesForUser(user);
    syncManagedUsersForUser(user);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  const addForm = useForm({ defaultValues: { name: '', section: '', year: '', password: '' } });
  const leaveForm = useForm({ defaultValues: { startDate: '', endDate: '', reason: '' } });
  const leaveDays = calculateLeaveDays(leaveForm.watch('startDate'), leaveForm.watch('endDate'));

  const stats = [
    { title: 'Department', value: user.department, subtitle: 'Every student account and review queue stays anchored to your department.', accent: 'blue' },
    { title: 'Managed Students', value: students.length, subtitle: 'Students currently reporting directly to your workspace.', accent: 'green' },
    { title: 'Approval Queue', value: inbox.length, subtitle: 'Student leave requests waiting for professor review.', accent: 'amber' }
  ];

  const teamColumns = useMemo(() => [
    { header: 'Name', accessor: 'name' },
    { header: 'Email', accessor: 'email' },
    { header: 'Section', accessor: 'section' },
    { header: 'Year', accessor: 'year' },
    { header: 'Action', render: (row) => <button type="button" className="button button--danger" onClick={() => setDeleteTarget(row)}>Delete</button> }
  ], []);

  const leaveColumns = useMemo(() => [
    { header: 'Leave Window', render: (row) => `${formatDate(row.startDate)} - ${formatDate(row.endDate)}` },
    { header: 'Days', render: (row) => row.numberOfDays },
    { header: 'Reason', render: (row) => <p className="record-copy">{row.reason}</p> },
    { header: 'Status', render: (row) => <StatusBadge status={row.overallStatus} /> },
    { header: 'Current Approver', render: (row) => row.currentApproverName || 'Finalized' }
  ], []);

  const onAddStudent = async (values) => {
    await addUser(ROLES.STUDENT, values, user);
    addForm.reset({ name: '', section: '', year: '', password: '' });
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
      <PageHero eyebrow="Professor Workspace" title={user.name} description="Manage students, submit your own leave when needed, and review incoming student requests from one aligned dashboard." accent="green">
        <div className="highlight-block">
          <p className="highlight-block__eyebrow">Reporting To</p>
          <p className="highlight-block__value hero-value">{hod?.name || 'Assigned HOD'}</p>
          <p className="highlight-block__copy">Department: {user.department}</p>
        </div>
      </PageHero>

      <div className="stat-grid">{stats.map((item) => <Card key={item.title} {...item} />)}</div>
      <TabSwitcher tabs={getViewTabs(user.role)} activeTab={activeTab} onChange={(tab) => setSearchParams({ tab })} />

      {activeTab === 'overview' ? (
        <div className="section-grid section-grid--two">
          <section className="panel">
            <h3 className="panel__title">Approval snapshot</h3>
            <p className="panel__copy">See the latest student requests that need immediate attention.</p>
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
              {!inbox.length ? <EmptyState title="No pending approvals" description="Student requests awaiting professor review will appear here." /> : null}
            </div>
          </section>
          <section className="panel">
            <h3 className="panel__title">Student roster</h3>
            <p className="panel__copy">A clean view of the students attached to your academic section management.</p>
            <Table columns={teamColumns} data={students} emptyMessage="No students available." />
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
                <p className="soft-info-card__copy">The total leave duration updates automatically as you change the dates.</p>
              </div>
              <FormInput label="Reason" name="reason" type="textarea" placeholder="Briefly explain the request" register={leaveForm.register} rules={{ required: 'Reason is required' }} errors={leaveForm.formState.errors} />
              {feedback ? <p className={feedback.includes('successfully') ? 'success-message' : 'error-message'}>{feedback}</p> : null}
              <button type="submit" disabled={leaveForm.formState.isSubmitting} className="button button--primary">{leaveForm.formState.isSubmitting ? 'Submitting...' : 'Submit Leave'}</button>
            </form>
          </section>
          <section className="panel">
            <h3 className="panel__title">Your leave workflow</h3>
            <div className="section-stack">
              <div className="note-card"><p className="record-title">Direct reviewer</p><p className="record-copy">Your leave requests move first to the HOD of your department.</p></div>
              <div className="note-card"><p className="record-title">Forwarding path</p><p className="record-copy">If needed, the HOD can forward the request upward to the Principal.</p></div>
            </div>
          </section>
        </div>
      ) : null}

      {activeTab === 'history' ? (
        <section className="panel">
          <div className="panel__header-row">
            <div>
              <h3 className="panel__title">My leave status</h3>
              <p className="panel__copy">Review every leave request you have submitted and its current decision state.</p>
            </div>
            {loading ? <LoadingSpinner label="Refreshing leave status" /> : null}
          </div>
          {myLeaves.length ? <Table columns={leaveColumns} data={myLeaves} emptyMessage="No leave requests found." /> : <EmptyState title="No leave requests yet" description="Your own leave requests will appear here after submission." />}
        </section>
      ) : null}

      {activeTab === 'team' ? (
        <div className="section-grid section-grid--two">
          <section className="panel">
            <p className="panel__eyebrow">Create Student Account</p>
            <h3 className="panel__title">Add a student</h3>
            <form className="section-stack" onSubmit={addForm.handleSubmit(onAddStudent)}>
              <FormInput label="Full Name" name="name" placeholder="Riya Sharma" register={addForm.register} rules={{ required: 'Name is required' }} errors={addForm.formState.errors} />
              <div className="info-grid">
                <FormInput label="Section" name="section" placeholder="CSE-A" register={addForm.register} rules={{ required: 'Section is required' }} errors={addForm.formState.errors} />
                <FormInput label="Year" name="year" placeholder="2nd Year" register={addForm.register} rules={{ required: 'Year is required' }} errors={addForm.formState.errors} />
              </div>
              <FormInput label="Temporary Password" name="password" type="password" placeholder="Create a password" register={addForm.register} rules={{ required: 'Password is required' }} errors={addForm.formState.errors} />
              <p className="form-field__description">Institutional email will be generated automatically as name.department@college.com.</p>
              <button type="submit" disabled={addForm.formState.isSubmitting} className="button button--primary">{addForm.formState.isSubmitting ? 'Creating...' : 'Create Student'}</button>
            </form>
          </section>
          <section className="panel">
            <Table columns={teamColumns} data={students} emptyMessage="No students added yet." />
          </section>
        </div>
      ) : null}

      {activeTab === 'requests' ? <LeaveRequestBoard requests={inbox} actor={user} onAction={updateLeaveWorkflow} getForwardTargetLabel={getForwardTargetLabel} emptyTitle="No requests to review" emptyDescription="Student leave requests awaiting professor action will appear here." /> : null}

      <Modal isOpen={Boolean(deleteTarget)} title="Remove Student" onClose={() => setDeleteTarget(null)} onConfirm={async () => { await removeUser(ROLES.STUDENT, deleteTarget.id); setDeleteTarget(null); }} confirmText="Delete">
        This will remove <strong>{deleteTarget?.name}</strong> from your student list.
      </Modal>
    </section>
  );
}

export default ProfessorDashboardPage;
