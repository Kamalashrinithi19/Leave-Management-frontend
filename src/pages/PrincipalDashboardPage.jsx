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
import { formatDate, getInitialTab, getViewTabs } from '../utils/helpers';

function PrincipalDashboardPage() {
  const { user } = useAuth();
  const { addUser, removeUser, getInboxForUser, getTeamForUser, getForwardTargetLabel, updateLeaveWorkflow, loading, syncLeavesForUser, syncManagedUsersForUser } = useAppData();
  const [searchParams, setSearchParams] = useSearchParams();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const activeTab = getInitialTab(user.role, searchParams.get('tab'));
  const hods = getTeamForUser(user);
  const inbox = getInboxForUser(user);

  useEffect(() => {
    syncLeavesForUser(user);
    syncManagedUsersForUser(user);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  const addForm = useForm({ defaultValues: { name: '', department: '', password: '' } });

  const stats = [
    { title: 'Departments', value: hods.length, subtitle: 'HOD-led departments currently aligned under principal oversight.', accent: 'blue' },
    { title: 'Pending Decisions', value: inbox.length, subtitle: 'HOD leave requests that need principal review.', accent: 'amber' },
    { title: 'Administrative Scope', value: user.department || 'Administration', subtitle: 'The principal workspace oversees the institution-wide hierarchy.', accent: 'violet' }
  ];

  const teamColumns = useMemo(() => [
    { header: 'Name', accessor: 'name' },
    { header: 'Email', accessor: 'email' },
    { header: 'Department', accessor: 'department' },
    { header: 'Action', render: (row) => <button type="button" className="button button--danger" onClick={() => setDeleteTarget(row)}>Delete</button> }
  ], []);

  const requestColumns = useMemo(() => [
    { header: 'Requester', render: (row) => row.requesterName },
    { header: 'Leave Window', render: (row) => `${formatDate(row.startDate)} - ${formatDate(row.endDate)}` },
    { header: 'Department', render: (row) => row.requesterDepartment },
    { header: 'Status', render: (row) => <StatusBadge status={row.overallStatus} /> }
  ], []);

  const onAddHod = async (values) => {
    await addUser(ROLES.HOD, values, user);
    addForm.reset({ name: '', department: '', password: '' });
    setSearchParams({ tab: 'team' });
  };

  return (
    <section className="dashboard-stack">
      <PageHero eyebrow="Principal Workspace" title="Institution-wide leave oversight with clean department visibility." description="Review HOD requests, create department heads, and keep the institution's leave workflow aligned through one polished approval center." accent="blue">
        <div className="highlight-block">
          <p className="highlight-block__eyebrow">Today&apos;s Focus</p>
          <p className="highlight-block__value hero-value">{inbox.length} request{inbox.length === 1 ? '' : 's'}</p>
          <p className="highlight-block__copy">Waiting at the principal level for a final decision.</p>
        </div>
      </PageHero>

      <div className="stat-grid">{stats.map((item) => <Card key={item.title} {...item} />)}</div>
      <TabSwitcher tabs={getViewTabs(user.role)} activeTab={activeTab} onChange={(tab) => setSearchParams({ tab })} />

      {activeTab === 'overview' ? (
        <div className="section-grid section-grid--two">
          <section className="panel">
            <h3 className="panel__title">Recent HOD requests</h3>
            <p className="panel__copy">A clear summary of the latest requests waiting at the top of the hierarchy.</p>
            {inbox.length ? <Table columns={requestColumns} data={inbox.slice(0, 4)} emptyMessage="No requests available." /> : <EmptyState title="Inbox clear" description="No HOD leave requests are waiting right now." />}
          </section>
          <section className="panel">
            <h3 className="panel__title">Department leadership roster</h3>
            <p className="panel__copy">A structured view of every HOD account created under the principal.</p>
            <Table columns={teamColumns} data={hods} emptyMessage="No HOD records available." />
          </section>
        </div>
      ) : null}

      {activeTab === 'team' ? (
        <div className="section-grid section-grid--two">
          <section className="panel">
            <p className="panel__eyebrow">Create HOD Account</p>
            <h3 className="panel__title">Add a Head of Department</h3>
            <form className="section-stack" onSubmit={addForm.handleSubmit(onAddHod)}>
              <FormInput label="Full Name" name="name" placeholder="Dr. Priya Menon" register={addForm.register} rules={{ required: 'Name is required' }} errors={addForm.formState.errors} />
              <FormInput label="Department" name="department" placeholder="Electronics" register={addForm.register} rules={{ required: 'Department is required' }} errors={addForm.formState.errors} />
              <FormInput label="Temporary Password" name="password" type="password" placeholder="Create a password" register={addForm.register} rules={{ required: 'Password is required' }} errors={addForm.formState.errors} />
              <p className="form-field__description">Institutional email will be generated automatically as name.department@college.com.</p>
              <button type="submit" disabled={addForm.formState.isSubmitting} className="button button--primary">{addForm.formState.isSubmitting ? 'Creating...' : 'Create HOD'}</button>
            </form>
          </section>
          <section className="panel">
            <div className="panel__header-row">
              <div>
                <h3 className="panel__title">Current HOD list</h3>
                <p className="panel__copy">Each department head appears here with aligned details and quick removal controls.</p>
              </div>
              {loading ? <LoadingSpinner label="Syncing roster" /> : null}
            </div>
            <Table columns={teamColumns} data={hods} emptyMessage="No HODs added yet." />
          </section>
        </div>
      ) : null}

      {activeTab === 'requests' ? <LeaveRequestBoard requests={inbox} actor={user} onAction={updateLeaveWorkflow} getForwardTargetLabel={getForwardTargetLabel} emptyTitle="No principal approvals pending" emptyDescription="Direct HOD leave requests will appear here when they need your review." /> : null}

      <Modal isOpen={Boolean(deleteTarget)} title="Remove HOD" onClose={() => setDeleteTarget(null)} onConfirm={async () => { await removeUser(ROLES.HOD, deleteTarget.id); setDeleteTarget(null); }} confirmText="Delete">
        This will remove <strong>{deleteTarget?.name}</strong> from the institutional leadership roster.
      </Modal>
    </section>
  );
}

export default PrincipalDashboardPage;
