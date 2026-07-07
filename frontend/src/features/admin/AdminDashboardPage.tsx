import { ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "../../components/PageHeader";

export function AdminDashboardPage() {
  return (
    <>
      <PageHeader eyebrow="Quản trị" title="Bảng quản trị" />
      <section className="grid gap-4 md:grid-cols-3">
        <Link className="panel rounded-md p-4 transition hover:border-mint" to="/vocabulary-sets">
          <ShieldCheck className="mb-3 text-mint" />
          <h2 className="font-bold">Bộ từ vựng</h2>
          <p className="mt-2 text-sm text-ink/60">Quản lý bộ từ và nhập JSON.</p>
        </Link>
        <Link className="panel rounded-md p-4 transition hover:border-mint" to="/grammar">
          <ShieldCheck className="mb-3 text-plum" />
          <h2 className="font-bold">Ngữ pháp</h2>
          <p className="mt-2 text-sm text-ink/60">Xem bài học ngữ pháp.</p>
        </Link>
        <Link className="panel rounded-md p-4 transition hover:border-mint" to="/exercises">
          <ShieldCheck className="mb-3 text-honey" />
          <h2 className="font-bold">Bài tập</h2>
          <p className="mt-2 text-sm text-ink/60">Kiểm tra bài tập có sẵn.</p>
        </Link>
      </section>
    </>
  );
}
