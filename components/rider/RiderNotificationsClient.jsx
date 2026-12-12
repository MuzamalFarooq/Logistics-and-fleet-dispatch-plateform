"use client";

import { CheckCheck, MessageSquare, Send } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import {
  markNotificationsReadAction,
  sendRiderMessageAction,
} from "@/app/actions/rider";
import { Button } from "@/components/shared/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { FormMessage } from "@/components/ui/FormMessage";
import { Select } from "@/components/ui/Select";

export function RiderNotificationsClient({
  organizationId,
  notifications,
  messages,
  dispatchContacts,
}) {
  const [readState, readAction, isReadPending] = useActionState(
    markNotificationsReadAction,
    null,
  );
  const [msgState, msgAction, isMsgPending] = useActionState(
    sendRiderMessageAction,
    null,
  );

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="rider-notifications-grid">
      <Card as="section" title="Operational Notifications">
        <div className="rider-section-bar">
          <span className="admin-subtext">
            {unreadCount > 0 ? `${unreadCount} unread notifications` : "All caught up"}
          </span>
          {unreadCount > 0 ? (
            <form action={readAction}>
              <input name="organizationId" type="hidden" value={organizationId} />
              <Button loading={isReadPending} loadingText="Updating..." type="submit" variant="secondary">
                <CheckCheck size={15} aria-hidden="true" />
                <span>Mark all read</span>
              </Button>
            </form>
          ) : null}
        </div>

        {readState?.error ? <FormMessage variant="error">{readState.error}</FormMessage> : null}
        {readState?.success ? <FormMessage variant="success">{readState.success}</FormMessage> : null}

        {notifications.length === 0 ? (
          <p className="admin-subtext">No dispatch notifications have arrived yet.</p>
        ) : (
          <ul className="rider-timeline">
            {notifications.map((item) => (
              <li key={item.id} data-unread={item.isRead ? "false" : "true"}>
                <div className="rider-timeline__head">
                  <strong>{item.title}</strong>
                  <div className="rider-badge-line">
                    {!item.isRead ? <Badge status="ACTIVE" variant="status">Unread</Badge> : null}
                    <span className="admin-subtext">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
                <p>{item.body}</p>
                <div className="rider-timeline__actions">
                  {item.shipment ? (
                    <Link
                      className="btn btn-quiet"
                      href={`/rider/deliveries/${item.shipment.id}?organizationId=${encodeURIComponent(organizationId)}`}
                    >
                      Open {item.shipment.referenceNumber}
                    </Link>
                  ) : null}
                  {!item.isRead ? (
                    <form action={readAction}>
                      <input name="organizationId" type="hidden" value={organizationId} />
                      <input name="notificationId" type="hidden" value={item.id} />
                      <Button type="submit" variant="quiet">
                        Mark read
                      </Button>
                    </form>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card as="section" title="Contact Dispatchers">
        <form action={msgAction} className="rider-message-form">
          <input name="organizationId" type="hidden" value={organizationId} />

          <Select id="notif-dispatch-recipient" label="Dispatcher" name="recipientUserId">
            <option value="">Organization dispatch desk</option>
            {dispatchContacts.map((contact) => (
              <option key={contact.user.id} value={contact.user.id}>
                {contact.user.name || contact.user.email} ({contact.role})
              </option>
            ))}
          </Select>

          <div className="field">
            <label htmlFor="notif-msg-body">Message</label>
            <textarea
              id="notif-msg-body"
              name="body"
              placeholder="Send a status update or operational question..."
              required
              rows={3}
            />
          </div>

          <label className="rider-checkbox-row">
            <input name="isUrgent" type="checkbox" value="true" />
            <span>Urgent message</span>
          </label>

          {msgState?.error ? <FormMessage variant="error">{msgState.error}</FormMessage> : null}
          {msgState?.success ? <FormMessage variant="success">{msgState.success}</FormMessage> : null}

          <Button loading={isMsgPending} loadingText="Sending..." type="submit" variant="primary">
            <MessageSquare size={15} aria-hidden="true" />
            <span>Send message</span>
            <Send size={13} aria-hidden="true" />
          </Button>
        </form>

        <h3 className="rider-subsection-heading">Recent messages</h3>
        {messages.length === 0 ? (
          <p className="admin-subtext">No dispatch thread activity yet.</p>
        ) : (
          <ul className="rider-message-list">
            {messages.map((msg) => (
              <li key={msg.id} className="rider-message-item" data-urgent={msg.isUrgent ? "true" : "false"}>
                <div className="rider-message-item__head">
                  <strong>
                    {msg.sender?.name || msg.sender?.email}
                    {msg.shipment ? ` • ${msg.shipment.referenceNumber}` : ""}
                  </strong>
                  <span>{new Date(msg.createdAt).toLocaleString()}</span>
                </div>
                <p>{msg.body}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
