import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { api, getErrorMessage } from "../../services/api";
import type { ApiItem, GrammarLesson } from "../../types";

export function GrammarDetailPage() {
  const { id } = useParams();
  const [lesson, setLesson] = useState<GrammarLesson | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<ApiItem<GrammarLesson>>(`/grammar-lessons/${id}`)
      .then(({ data }) => setLesson(data.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  if (!lesson) {
    return (
      <>
        <Link className="btn-soft" to="/grammar">
          <ArrowLeft size={17} /> Ngữ pháp
        </Link>
        <div className="mt-5 text-sm text-ink/60">{error || "Đang tải bài học..."}</div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={lesson.level || "Ngữ pháp"}
        title={lesson.title}
        action={
          <Link className="btn-soft" to="/grammar">
            <ArrowLeft size={17} /> Ngữ pháp
          </Link>
        }
      />
      <article className="grid gap-5 lg:grid-cols-[1fr_0.75fr]">
        <section className="panel rounded-md p-5">
          <p className="text-base text-ink/70">{lesson.description}</p>
          {lesson.formula && (
            <>
              <h2 className="section-title mt-6">Công thức</h2>
              <div className="mt-3 rounded-md bg-paper p-3 font-mono text-sm">{lesson.formula}</div>
            </>
          )}
          {lesson.usageNote && (
            <>
              <h2 className="section-title mt-6">Cách dùng</h2>
              <p className="mt-3 text-sm leading-6 text-ink/70">{lesson.usageNote}</p>
            </>
          )}
        </section>
        <aside className="panel rounded-md p-5">
          <h2 className="section-title mb-3">Ví dụ</h2>
          <div className="space-y-3">
            {lesson.examples?.map((example) => (
              <div className="rounded-md border border-line bg-white p-3 text-sm font-semibold" key={example}>
                {example}
              </div>
            ))}
          </div>
          {lesson.exercises && lesson.exercises.length > 0 && (
            <Link className="btn-primary mt-5 w-full" to="/exercises">
              Làm bài tập
            </Link>
          )}
        </aside>
      </article>
    </>
  );
}
