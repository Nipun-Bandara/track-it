"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Plus, Edit2, Trash2 } from "lucide-react";
import DeleteConfirmationDialog from "@/components/Model";
import EditActivityDialog from "@/components/EditActivityDialog";
import * as store from "@/lib/store";
import type { Target } from "@/lib/types";

export default function Targets() {
  const [targets, setTargets] = useState<Target[]>(() => store.getTargets());
  const [newDescription, setNewDescription] = useState("");
  const [targetToDelete, setTargetToDelete] = useState<Target | null>(null);
  const [targetToEdit, setTargetToEdit] = useState<Target | null>(null);

  const handleAddTarget = (e: React.FormEvent) => {
    e.preventDefault();
    const description = newDescription.trim();
    if (!description) return;
    const target = store.addTarget(description);
    setTargets((prev) => [...prev, target]);
    setNewDescription("");
    toast.success("Target added");
  };

  const handleConfirmDelete = () => {
    if (!targetToDelete) return;
    store.deleteTarget(targetToDelete.id);
    setTargets((prev) => prev.filter((t) => t.id !== targetToDelete.id));
    setTargetToDelete(null);
    toast.success("Target deleted");
  };

  const handleConfirmEdit = (description: string) => {
    if (!targetToEdit) return;
    const updated = store.updateTarget(targetToEdit.id, description);
    if (updated) {
      setTargets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      toast.success("Target updated");
    }
    setTargetToEdit(null);
  };

  return (
    <div className="bg-backgroundSecondary/60 p-4 sm:p-6 rounded-2xl border border-borderPrimary space-y-4 sm:space-y-6">
      <h2 className="text-lg sm:text-xl font-bold tracking-tight">Main Targets</h2>

      <div className="space-y-4">
        {targets.length > 0 ? (
          <ul className="space-y-2 sm:space-y-3">
            {targets.map((target) => (
              <li
                key={target.id}
                className="flex items-center justify-between gap-2 bg-backgroundSecondary hover:bg-hoverPrimary p-2 pl-3 rounded-xl border border-borderPrimary group"
              >
                <span className="text-textPrimary text-sm flex-1 break-words min-w-0">
                  {target.description}
                </span>
                <div className="flex items-center gap-1 shrink-0 transition-opacity hover-reveal">
                  <button
                    onClick={() => setTargetToEdit(target)}
                    className="p-2 text-textSecondary hover:text-secondary hover:bg-secondary/10 rounded-md transition-colors"
                    title="Edit target"
                    aria-label="Edit target"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setTargetToDelete(target)}
                    className="p-2 text-textSecondary hover:text-red-500 hover:bg-red-500/10 rounded-md transition-colors"
                    title="Delete target"
                    aria-label="Delete target"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-textSecondary text-sm italic">No targets defined yet.</p>
        )}

        <form onSubmit={handleAddTarget} className="flex items-center gap-2">
          <input
            type="text"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            placeholder="Add a new target..."
            enterKeyHint="done"
            className="flex-1 min-w-0 bg-backgroundSecondary border border-borderPrimary rounded-xl px-4 py-2.5 text-base sm:text-sm text-textPrimary focus:outline-none focus:ring-2 focus:ring-secondary/50 placeholder:text-textSecondary transition-all"
          />
          <button
            type="submit"
            disabled={!newDescription.trim()}
            className="flex items-center justify-center gap-2 min-w-11 px-3 sm:px-4 py-2.5 bg-backgroundSecondary hover:bg-hoverPrimary disabled:bg-hoverPrimary disabled:text-textSecondary border border-borderPrimary font-medium rounded-xl text-sm"
            aria-label="Add target"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Target</span>
          </button>
        </form>
      </div>

      <DeleteConfirmationDialog
        open={targetToDelete !== null}
        itemName={targetToDelete?.description ?? "this target"}
        itemLabel="target"
        title="Delete target"
        confirmLabel="Delete target"
        onConfirm={handleConfirmDelete}
        onCancel={() => setTargetToDelete(null)}
      />

      <EditActivityDialog
        open={targetToEdit !== null}
        activityName={targetToEdit?.description ?? ""}
        title="Edit target"
        description="Update the description of your target."
        inputPlaceholder="Target description"
        confirmLabel="Save changes"
        onConfirm={handleConfirmEdit}
        onCancel={() => setTargetToEdit(null)}
      />
    </div>
  );
}
