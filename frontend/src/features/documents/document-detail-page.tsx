import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { ErrorPanel } from "@/components/async-state";
import { useContextBar } from "@/components/context-bar";
import { DocumentDetails } from "@/components/document-details";
import { Button } from "@/components/ui/button";

export function DocumentDetailPage() {
  const { documentId = "" } = useParams();
  const navigate = useNavigate();
  useContextBar(
    [
      { label: "情报检索", to: "/intelligence" },
      { label: "原始文档" },
    ],
    "原始文档",
  );

  function back() {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate("/intelligence");
    }
  }

  if (!documentId) {
    return (
      <ErrorPanel
        title="文档地址无效"
        message="地址缺少 document_id；请从情报页或报告证据选择一份文档。"
      />
    );
  }

  return (
    <div className="space-y-5">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="-ml-2 text-muted-foreground"
        onClick={back}
      >
        <ArrowLeft aria-hidden="true" />
        返回
      </Button>
      <DocumentDetails
        documentId={documentId}
        onReadContext={(chunkId) =>
          navigate(`/intelligence?chunk=${encodeURIComponent(chunkId)}`)
        }
      />
    </div>
  );
}
