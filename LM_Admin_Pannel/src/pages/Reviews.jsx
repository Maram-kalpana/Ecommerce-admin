import { useState } from "react";
import { Check, X, MessageSquare, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DataTable } from "@/components/DataTable";
import { getReviews, approveReview, rejectReview, replyToReview, deleteReview } from "@/services/reviewService";

export default function Reviews() {
  const queryClient = useQueryClient();

  const { data: reviewsResponse, isLoading, error, refetch } = useQuery({
    queryKey: ["reviews"],
    queryFn: () => getReviews(),
  });
  const reviews = reviewsResponse?.data || [];

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["reviews"] });

  const approveMutation = useMutation({
    mutationFn: (id) => approveReview(id),
    onSuccess: () => { invalidate(); toast.success("Review approved."); },
    onError: (err) => toast.error(err.response?.data?.message || err.message),
  });

  const rejectMutation = useMutation({
    mutationFn: (id) => rejectReview(id),
    onSuccess: () => { invalidate(); toast.success("Review rejected."); },
    onError: (err) => toast.error(err.response?.data?.message || err.message),
  });

  const replyMutation = useMutation({
    mutationFn: ({ id, reply }) => replyToReview(id, reply),
    onSuccess: () => { invalidate(); toast.success("Reply sent."); },
    onError: (err) => toast.error(err.response?.data?.message || err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteReview(id),
    onSuccess: () => { invalidate(); toast.success("Review deleted."); },
    onError: (err) => toast.error(err.response?.data?.message || err.message),
  });

  const [replyId, setReplyId] = useState(null);
  const [replyText, setReplyText] = useState("");

  const handleApprove = (id) => approveMutation.mutate(id);
  const handleReject = (id) => rejectMutation.mutate(id);

  const handleReply = (id) => {
    if (!replyText.trim()) return toast.error("Enter reply text.");
    replyMutation.mutate({ id, reply: replyText.trim() });
    setReplyId(null);
    setReplyText("");
  };

  const handleDelete = (id) => {
    if (window.confirm("Delete this review?")) {
      deleteMutation.mutate(id);
    }
  };

  const inputClass = "h-10 px-3 rounded-lg bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30";

  if (isLoading) {
    return (
      <div className="p-6 max-w-[1100px] mx-auto flex items-center justify-center min-h-[300px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-[1100px] mx-auto flex items-center justify-center min-h-[300px] gap-2 text-destructive">
        <span>Failed to load reviews. Please try again.</span>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-[1100px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Reviews</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage customer product reviews</p>
      </div>

      <DataTable
        columns={[
          { key: "customer_name", label: "Customer", render: (r) => r.customer_name || r.customer?.name || "—" },
          { key: "product_name", label: "Product", render: (r) => r.product_name || r.product?.name || "—" },
          {
            key: "rating", label: "Rating",
            render: (r) => <span className="text-orange-500">{"★".repeat(r.rating)}</span>,
          },
          {
            key: "comment", label: "Comment",
            render: (r) => <span className="line-clamp-2 max-w-xs">{r.comment}</span>,
          },
          {
            key: "status", label: "Status",
            render: (r) => (
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                r.status === "approved" ? "bg-green-100 text-green-700" :
                r.status === "rejected" ? "bg-red-100 text-red-700" :
                "bg-yellow-100 text-yellow-700"
              }`}>
                {r.status}
              </span>
            ),
          },
          {
            key: "actions", label: "Actions",
            render: (r) => (
              <div className="flex gap-2">
                {r.status === "pending" && (
                  <>
                    <button
                      onClick={() => handleApprove(r.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-green-600 hover:bg-green-100"
                      title="Approve"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleReject(r.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-red-600 hover:bg-red-100"
                      title="Reject"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </>
                )}
                <button
                  onClick={() => { setReplyId(replyId === r.id ? null : r.id); setReplyText(""); }}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-blue-600 hover:bg-blue-100"
                  title="Reply"
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(r.id)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-destructive hover:bg-destructive/10"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ),
          },
        ]}
        data={reviews}
        searchPlaceholder="Search reviews..."
        itemLabel="reviews"
        renderRow={(r) => (
          <>
            {replyId === r.id && (
              <div className="px-4 py-2 bg-secondary/30 border-t border-border flex gap-2 items-center">
                <input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type your reply..."
                  className={`flex-1 ${inputClass}`}
                  autoFocus
                />
                <button
                  onClick={() => handleReply(r.id)}
                  className="h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium"
                >
                  Send Reply
                </button>
              </div>
            )}
          </>
        )}
      />
    </div>
  );
}
