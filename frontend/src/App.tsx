import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { AdminDashboardPage } from "./features/admin/AdminDashboardPage";
import { LearnPage } from "./features/learning/LearnPage";
import { ReviewPage } from "./features/learning/ReviewPage";
import { ProgressPage } from "./features/learning/ProgressPage";
import { DeckDetailPage } from "./features/vocabulary/DeckDetailPage";
import { DecksPage } from "./features/vocabulary/DecksPage";
import { GrammarPage } from "./features/grammar/GrammarPage";
import { ExamsPage } from "./features/exercise/ExamsPage";
import { TakeExamPage } from "./features/exercise/TakeExamPage";
import { ExamAttemptDetailsPage } from "./features/exercise/ExamAttemptDetailsPage";
import { useAuthStore } from "./store/authStore";

export default function App() {
  const loadMe = useAuthStore((state) => state.loadMe);

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/decks" replace />} />
        <Route path="/decks" element={<DecksPage />} />
        <Route path="/decks/:id" element={<DeckDetailPage />} />
        <Route path="/learn" element={<LearnPage />} />
        <Route path="/review" element={<ReviewPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/grammar" element={<GrammarPage />} />
        <Route path="/exams" element={<ExamsPage />} />
        <Route path="/exams/:id" element={<TakeExamPage />} />
        <Route path="/exams/attempts/:id" element={<ExamAttemptDetailsPage />} />
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/decks" replace />} />
    </Routes>
  );
}
