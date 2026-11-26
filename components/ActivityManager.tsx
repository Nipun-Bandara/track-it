"use client";

import { useState } from "react";
import { Plus, Trash2, Edit2, Activity as ActivityIcon } from "lucide-react";
import type { Activity } from "@/lib/types";
import DeleteConfirmationDialog from "@/components/Model";
import EditActivityDialog from "@/components/EditActivityDialog";

interface ActivityManagerProps {
  activities: Activity[];
  onAddActivity: (name: string) => void;
  onDeleteActivity: (id: string) => void;
  onEditActivity: (id: string, newName: string) => void;
}

export default function ActivityManager({
  activities,
  onAddActivity,
  onDeleteActivity,
  onEditActivity,
}: ActivityManagerProps) {
  const [newActivityName, setNewActivityName] = useState("");
  const [activityToDelete, setActivityToDelete] = useState<Activity | null>(null);
  const [activityToEdit, setActivityToEdit] = useState<Activity | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newActivityName.trim();
    if (!name) return;
    onAddActivity(name);
    setNewActivityName("");
  };

  return (
    <div className="bg-backgroundSecondary/60 border border-borderPrimary p-4 sm:p-6 rounded-xl flex flex-col h-full">
      <div className="flex items-center gap-2 mb-4 sm:mb-6">
        <ActivityIcon className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-medium text-textPrimary">Activities</h3>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-4 sm:mb-6">
        <input
          type="text"
          value={newActivityName}
          onChange={(e) => setNewActivityName(e.target.value)}
          placeholder="e.g. Read 10 pages..."
          maxLength={60}
          enterKeyHint="done"
          className="flex-1 min-w-0 bg-backgroundSecondary border border-borderPrimary rounded-lg px-4 py-2 text-base sm:text-sm text-textPrimary placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
        />
        <button
          type="submit"
          disabled={!newActivityName.trim()}
          className="bg-backgroundSecondary hover:bg-hoverPrimary disabled:bg-hoverPrimary disabled:text-textSecondary border border-borderPrimary p-2 rounded-lg disabled:cursor-not-allowed flex items-center justify-center min-w-11"
          aria-label="Add activity"
        >
          <Plus className="w-5 h-5" />
        </button>
      </form>

      <div className="flex-1 overflow-y-auto space-y-2">
        {activities.length === 0 ? (
          <div className="text-center py-8 text-textSecondary text-sm">
            No activities set for this month yet.
          </div>
        ) : (
          activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-center justify-between p-2 pl-3 rounded-lg bg-backgroundSecondary hover:bg-hoverPrimary border border-borderPrimary transition-colors group"
            >
              <span className="text-sm font-medium text-textPrimary truncate pr-2">
                {activity.name}
              </span>
              {/* Always visible on touch screens; revealed on hover with a mouse. */}
              <div className="flex items-center gap-1 shrink-0 transition-opacity hover-reveal">
                <button
                  type="button"
                  onClick={() => setActivityToEdit(activity)}
                  className="text-textSecondary hover:text-blue-400 p-2 rounded hover:bg-hoverPrimary"
                  aria-label="Edit activity"
                  title="Edit activity"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActivityToDelete(activity)}
                  className="text-textSecondary hover:text-red-400 p-2 rounded hover:bg-hoverPrimary"
                  aria-label="Delete activity"
                  title="Delete activity"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <DeleteConfirmationDialog
        open={activityToDelete !== null}
        itemName={activityToDelete?.name ?? "this activity"}
        onConfirm={() => {
          if (activityToDelete) onDeleteActivity(activityToDelete.id);
          setActivityToDelete(null);
        }}
        onCancel={() => setActivityToDelete(null)}
      />

      <EditActivityDialog
        open={activityToEdit !== null}
        activityName={activityToEdit?.name ?? ""}
        onConfirm={(newName) => {
          if (activityToEdit) onEditActivity(activityToEdit.id, newName);
          setActivityToEdit(null);
        }}
        onCancel={() => setActivityToEdit(null)}
      />
    </div>
  );
}
