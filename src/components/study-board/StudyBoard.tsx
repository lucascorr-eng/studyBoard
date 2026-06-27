"use client";

import { useState } from "react";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { KanbanBoard } from "./KanbanBoard";
import { DailyChecklist } from "./DailyChecklist";
import { CalendarSection } from "./CalendarSection";
import { MonthlyTasks } from "./MonthlyTasks";
import { AddTaskModal } from "./AddTaskModal";

export function StudyBoard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);

  return (
    <div className="relative mx-auto flex min-h-screen w-full max-w-[1440px] flex-col bg-background-page">
      <Header
        isMenuOpen={isSidebarOpen}
        onMenuToggle={() => setIsSidebarOpen((prev) => !prev)}
      />

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="flex gap-6 px-6 py-6">
        <KanbanBoard onAddTask={() => setIsAddTaskModalOpen(true)} />
        <DailyChecklist />
      </main>

      <section className="flex h-[240px] gap-3 px-6 pb-6">
        <CalendarSection />
        <MonthlyTasks />
      </section>

      <AddTaskModal
        isOpen={isAddTaskModalOpen}
        onClose={() => setIsAddTaskModalOpen(false)}
      />
    </div>
  );
}
