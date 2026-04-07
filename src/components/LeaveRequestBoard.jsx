import { useMemo, useState } from 'react';
import EmptyState from './EmptyState';
import Modal from './Modal';
import StatusBadge from './StatusBadge';
import Table from './Table';
import { formatDate, formatRole } from '../utils/helpers';

function LeaveRequestBoard({ requests, actor, onAction, getForwardTargetLabel, emptyTitle, emptyDescription }) {
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [actionType, setActionType] = useState('approve');
  const [note, setNote] = useState('');

  const columns = useMemo(
    () => [
      {
        header: 'Applicant',
        render: (row) => (
          <div>
            <p className="record-title">{row.requesterName}</p>
            <p className="record-meta">{formatRole(row.requesterRole)} � {row.requesterDepartment}</p>
          </div>
        )
      },
      {
        header: 'Leave Window',
        render: (row) => `${formatDate(row.startDate)} - ${formatDate(row.endDate)}`
      },
      { header: 'Days', render: (row) => `${row.numberOfDays} day${row.numberOfDays === 1 ? '' : 's'}` },
      {
        header: 'Status',
        render: (row) => <StatusBadge status={row.overallStatus} />
      },
      {
        header: 'Action',
        render: (row) => (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button 
              type="button" 
              onClick={async () => {
                await onAction({ leaveId: row.id, actor, action: 'approve', note: '' });
              }} 
              className="button button--success"
              style={{ fontSize: '12px', padding: '6px 12px' }}
            >
              Approve
            </button>
            <button 
              type="button" 
              onClick={async () => {
                await onAction({ leaveId: row.id, actor, action: 'reject', note: 'Rejected' });
              }} 
              className="button button--danger"
              style={{ fontSize: '12px', padding: '6px 12px' }}
            >
              Reject
            </button>
            <button 
              type="button" 
              onClick={() => setSelectedRequest(row)} 
              className="button button--primary"
              style={{ fontSize: '12px', padding: '6px 12px' }}
            >
              Review
            </button>
          </div>
        )
      }
    ],
    [actor, onAction]
  );

  const closeModal = () => {
    setSelectedRequest(null);
    setActionType('approve');
    setNote('');
  };

  const handleConfirm = async () => {
    await onAction({ leaveId: selectedRequest.id, actor, action: actionType, note });
    closeModal();
  };

  return (
    <>
      {requests.length ? <Table columns={columns} data={requests} emptyMessage="No requests pending." /> : <EmptyState title={emptyTitle} description={emptyDescription} />}

      <Modal isOpen={Boolean(selectedRequest)} title="Review Leave Request" onClose={closeModal} onConfirm={handleConfirm} confirmText="Submit" tone="primary">
        {selectedRequest ? (
          <div className="review-dialog">
            <div className="review-card">
              <div className="review-card__head">
                <div>
                  <p className="record-title">{selectedRequest.requesterName}</p>
                  <p className="record-meta">{formatRole(selectedRequest.requesterRole)} � {selectedRequest.requesterDepartment}</p>
                </div>
                <StatusBadge status={selectedRequest.overallStatus} />
              </div>
              <div className="info-grid">
                <div>
                  <p className="record-meta">Start Date</p>
                  <p className="record-title">{formatDate(selectedRequest.startDate)}</p>
                </div>
                <div>
                  <p className="record-meta">End Date</p>
                  <p className="record-title">{formatDate(selectedRequest.endDate)}</p>
                </div>
                <div>
                  <p className="record-meta">Days</p>
                  <p className="record-title">{selectedRequest.numberOfDays}</p>
                </div>
                <div>
                  <p className="record-meta">Current Approver</p>
                  <p className="record-title">{selectedRequest.currentApproverName || 'Finalized'}</p>
                </div>
              </div>
              <p className="record-copy">{selectedRequest.reason}</p>
            </div>

            <div>
              <h4 className="review-title">Action</h4>
              <div className="review-form">
                <label className="form-field">
                  <span className="form-field__label">Decision</span>
                  <select className="form-field__control" value={actionType} onChange={(event) => setActionType(event.target.value)}>
                    <option value="approve">Approve</option>
                    <option value="reject">Reject</option>
                    {getForwardTargetLabel(selectedRequest, actor) ? <option value="forward">Forward</option> : null}
                  </select>
                </label>
                <label className="form-field">
                  <span className="form-field__label">Notes</span>
                  <textarea className="form-field__control form-field__control--textarea" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Add supporting context for your decision" />
                </label>
                {actionType === 'forward' && getForwardTargetLabel(selectedRequest, actor) ? (
                  <div className="highlight-block">
                    <p className="highlight-block__eyebrow">Forwarding Path</p>
                    <p className="highlight-block__copy">This request will be moved to {getForwardTargetLabel(selectedRequest, actor)} for the next level review.</p>
                  </div>
                ) : null}
              </div>
            </div>

            <div>
              <h4 className="review-title">History</h4>
              <div className="review-notes">
                {selectedRequest.history?.length ? selectedRequest.history.map((entry) => (
                  <div key={entry.id} className="note-card">
                    <div className="note-card__head">
                      <div>
                        <p className="record-title">{entry.by}</p>
                        <p className="record-meta">{formatRole(entry.role)}</p>
                      </div>
                      <StatusBadge status={entry.type} />
                    </div>
                    <p className="record-copy">{entry.message}</p>
                    <p className="record-meta">{formatDate(entry.date)}</p>
                  </div>
                )) : <EmptyState title="No history yet" description="This request has not received any review actions yet." />}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  );
}

export default LeaveRequestBoard;
