"use client";

import { useState } from "react";
import { Header } from "@/components/study-board/Header";
import { Sidebar } from "@/components/study-board/Sidebar";
import { AddDateModal } from "@/components/study-board/AddDateModal";
import { AddTaskModal } from "@/components/study-board/AddTaskModal";
import { CalendarCard } from "./CalendarCard";
import { MetasCard } from "./MetasCard";
import { DatasCard } from "./DatasCard";
import { TasksTable } from "./TasksTable";

export function PlanningPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAddDateModalOpen, setIsAddDateModalOpen] = useState(false);
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);

  return (
    <div className="relative mx-auto flex min-h-screen w-full max-w-[1440px] flex-col bg-background-page">
      <Header
        isMenuOpen={isSidebarOpen}
        onMenuToggle={() => setIsSidebarOpen((prev) => !prev)}
        title="PLANEJAMENTO"
      />

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="flex flex-1 flex-col gap-5 p-6">
        <div className="flex h-[410px] gap-6">
          <CalendarCard onAddDate={() => setIsAddDateModalOpen(true)} />

          <div className="flex flex-1 flex-col gap-4">
            <MetasCard />
            <DatasCard />
          </div>
        </div>

        <TasksTable onAddTask={() => setIsAddTaskModalOpen(true)} />
      </main>

      <AddDateModal
        isOpen={isAddDateModalOpen}
        onClose={() => setIsAddDateModalOpen(false)}
      />

      <AddTaskModal
        isOpen={isAddTaskModalOpen}
        onClose={() => setIsAddTaskModalOpen(false)}
      />
    </div>
  );
}
