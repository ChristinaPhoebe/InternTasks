import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getApiError, postApi } from "../api";
import { PostEditor } from "../components/PostEditor";
import { Alert } from "../components/Alert";
import { PageHeader } from "../components/ui";
import { PostInput } from "../types";

export default function PostNew() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (input: PostInput) => {
    setError("");
    setSaving(true);
    try {
      const post = await postApi.create(input);
      navigate(`/posts/${post._id}`);
    } catch (err) {
      setError(getApiError(err));
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="Write a post" subtitle="Share your thoughts with the community" />
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}
      <PostEditor onSubmit={handleSubmit} loading={saving} submitLabel="Publish" />
    </div>
  );
}
