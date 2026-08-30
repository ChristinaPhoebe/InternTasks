import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getApiError, postApi } from "../api";
import { PostEditor } from "../components/PostEditor";
import { Alert } from "../components/Alert";
import { Spinner } from "../components/Spinner";
import { PageHeader } from "../components/ui";
import { PostInput } from "../types";

export default function PostEdit() {
  const { id = "" } = useParams();
  const navigate = useNavigate();

  const [initial, setInitial] = useState<PostInput | undefined>(undefined);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    postApi
      .detail(id)
      .then((post) =>
        setInitial({
          title: post.title,
          content: post.content,
          category: post.category,
          tags: post.tags,
        })
      )
      .catch((err) => {
        const msg = getApiError(err);
        if (msg.toLowerCase().includes("not found")) setNotFound(true);
        else setError(msg);
      });
  }, [id]);

  if (notFound) {
    return (
      <div className="mx-auto max-w-md text-center">
        <Alert>Post not found.</Alert>
      </div>
    );
  }

  const handleSubmit = async (input: PostInput) => {
    setError("");
    setSaving(true);
    try {
      const post = await postApi.update(id, input);
      navigate(`/posts/${post._id}`);
    } catch (err) {
      setError(getApiError(err));
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="Edit post" subtitle="Update your published post" />
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}
      {!initial ? (
        <Spinner label="Loading post..." />
      ) : (
        <PostEditor initial={initial} onSubmit={handleSubmit} loading={saving} submitLabel="Save changes" />
      )}
    </div>
  );
}
