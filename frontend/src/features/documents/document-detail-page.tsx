import { ArrowLeft } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ErrorPanel } from "@/components/async-state";
import { DocumentDetails } from "@/components/document-details";
import { Button } from "@/components/ui/button";

export function DocumentDetailPage() {
  const { documentId = "" } = useParams();
  const navigate = useNavigate();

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
      <PageIntro documentId={documentId} />
      <DocumentDetails
        documentId={documentId}
        onReadContext={(chunkId) =>
          navigate(`/intelligence?chunk=${encodeURIComponent(chunkId)}`)
        }
      />
    </div>
  );
}

function PageIntro({ documentId }: { documentId: string }) {
  return (
    <p className="text-xs text-muted-foreground">
      文档 <span className="font-code">{documentId}</span>{" "}
      的采集与处理详情；如需对照它在报告中的引用，请回到对应报告的证据面板。
      <Link
        to="/research"
        className="ml-1 font-medium text-primary underline-offset-4 hover:underline"
      >
        前往研究报告
      </Link>
    </p>
  );
}
