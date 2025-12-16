import React, { useState, useEffect } from 'react';
import { Subject, StudySession, CalendarEvent, ScheduledTask, AppView, Folder, StoredFile } from './types';
import { Sidebar } from './components/Sidebar';
import { MobileNav } from './components/MobileNav';
import { Dashboard } from './components/views/Dashboard';
import { Logger } from './components/views/Logger';
import { ExamManager } from './components/views/ExamManager'; 
import { Simulator } from './components/views/Simulator';
import { MaterialsDrive } from './components/views/MaterialsDrive';

const App: React.FC = () => {
  // --- THEME STATE ---
  // Default to 'dark' for eye comfort
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('studiamed_theme');
    return (saved as 'light' | 'dark') || 'dark';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('studiamed_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // --- APP STATE ---
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  
  // Data State
  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const saved = localStorage.getItem('studiamed_subjects');
    return saved ? JSON.parse(saved) : [];
  });

  const [sessions, setSessions] = useState<StudySession[]>(() => {
    const saved = localStorage.getItem('studiamed_sessions');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [events, setEvents] = useState<CalendarEvent[]>(() => {
    const saved = localStorage.getItem('studiamed_events');
    if (saved) return JSON.parse(saved);
    const oldExams = localStorage.getItem('studiamed_exams');
    if (oldExams) {
      const parsed = JSON.parse(oldExams);
      return parsed.map((e: any) => ({
        id: e.id,
        date: e.date,
        title: e.name,
        type: 'exam',
        subjectId: e.subjectId
      }));
    }
    return [];
  });

  const [tasks, setTasks] = useState<ScheduledTask[]>(() => {
    const saved = localStorage.getItem('studiamed_tasks');
    return saved ? JSON.parse(saved) : [];
  });

  // --- DRIVE STATE ---
  const [folders, setFolders] = useState<Folder[]>(() => {
    const saved = localStorage.getItem('studiamed_folders');
    return saved ? JSON.parse(saved) : [];
  });

  const [files, setFiles] = useState<StoredFile[]>(() => {
    const saved = localStorage.getItem('studiamed_files');
    return saved ? JSON.parse(saved) : [];
  });

  // --- PERSISTENCE ---
  useEffect(() => { localStorage.setItem('studiamed_subjects', JSON.stringify(subjects)); }, [subjects]);
  useEffect(() => { localStorage.setItem('studiamed_sessions', JSON.stringify(sessions)); }, [sessions]);
  useEffect(() => { localStorage.setItem('studiamed_events', JSON.stringify(events)); }, [events]);
  useEffect(() => { localStorage.setItem('studiamed_tasks', JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem('studiamed_folders', JSON.stringify(folders)); }, [folders]);
  useEffect(() => { localStorage.setItem('studiamed_files', JSON.stringify(files)); }, [files]);

  // --- HANDLERS ---
  const handleSaveSession = (session: StudySession, newSubject?: Subject) => {
    if (newSubject) {
      setSubjects(prev => [...prev, newSubject]);
    }
    setSessions(prev => [session, ...prev]);
    setCurrentView(AppView.DASHBOARD);
    alert("Conteúdo registrado! Agora o algoritmo pode incluir isso nas suas revisões.");
  };

  const handleDeleteSession = (id: string) => {
    if (window.confirm("Tem certeza que deseja apagar este registro de estudo?")) {
      setSessions(prev => prev.filter(s => s.id !== id));
    }
  };

  const handleSaveEvent = (event: CalendarEvent) => {
    setEvents(prev => [...prev, event]);
  };

  const handleDeleteEvent = (id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  const handleUpdateSchedule = (newTasks: ScheduledTask[]) => {
    setTasks(newTasks);
    setCurrentView(AppView.DASHBOARD);
  };

  const handleToggleTask = (taskId: string) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t));
  };

  // --- DRIVE HANDLERS ---
  const handleAddFolder = (name: string, parentId: string | null) => {
    const newFolder: Folder = {
      id: crypto.randomUUID(),
      name,
      parentId,
      createdAt: new Date().toISOString()
    };
    setFolders(prev => [...prev, newFolder]);
  };

  const handleAddFile = (
    file: File, 
    parentId: string | null, 
    dateStudied: string, 
    subjectId: string, 
    newSubject?: Subject
  ) => {
    if (file.size > 4 * 1024 * 1024) {
      alert("Arquivo muito grande. Limite de 4MB.");
      return;
    }

    if (newSubject) {
      setSubjects(prev => [...prev, newSubject]);
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = reader.result as string;
      const sessionId = crypto.randomUUID();
      const fileId = crypto.randomUUID();

      const newFile: StoredFile = {
        id: fileId,
        folderId: parentId,
        name: file.name,
        data: base64Data,
        size: file.size,
        dateStudied,
        linkedSessionId: sessionId
      };

      const session: StudySession = {
        id: sessionId,
        subjectId: subjectId,
        topic: file.name.replace('.pdf', ''), 
        summary: `Estudo baseado no arquivo: ${file.name}. (Registrado via Biblioteca)`,
        fileData: base64Data,
        fileName: file.name,
        dateLogged: dateStudied,
        confidenceLevel: 'medium' 
      };

      setFiles(prev => [...prev, newFile]);
      setSessions(prev => [session, ...prev]); 
      alert(`Arquivo salvo e estudo do dia ${new Date(dateStudied).toLocaleDateString('pt-BR')} registrado!`);
    };
    reader.readAsDataURL(file);
  };

  // --- RENDER VIEW ---
  const renderView = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return (
          <Dashboard 
            tasks={tasks} 
            sessions={sessions} 
            subjects={subjects}
            onChangeView={setCurrentView} 
            onToggleTask={handleToggleTask}
            onDeleteSession={handleDeleteSession}
          />
        );
      case AppView.LOGGER:
        return <Logger subjects={subjects} onSaveSession={handleSaveSession} />;
      case AppView.MATERIALS:
        return (
          <MaterialsDrive 
            folders={folders} 
            files={files} 
            subjects={subjects}
            onAddFolder={handleAddFolder} 
            onAddFile={handleAddFile} 
          />
        );
      case AppView.EXAMS:
        return (
          <ExamManager 
            events={events} 
            tasks={tasks}
            subjects={subjects} 
            sessions={sessions} 
            onSaveEvent={handleSaveEvent} 
            onDeleteEvent={handleDeleteEvent} 
            onGenerateSchedule={handleUpdateSchedule}
            onChangeView={setCurrentView} // Passed to allow navigation to Simulator
          />
        );
      case AppView.SIMULATOR:
        return <Simulator sessions={sessions} />;
      default:
        return (
          <Dashboard 
            tasks={tasks} 
            sessions={sessions} 
            subjects={subjects}
            onChangeView={setCurrentView} 
            onToggleTask={handleToggleTask} 
            onDeleteSession={handleDeleteSession}
          />
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-gray-100 font-sans transition-colors duration-200">
      <Sidebar 
        currentView={currentView} 
        onChangeView={setCurrentView} 
        toggleTheme={toggleTheme} 
        isDark={theme === 'dark'} 
      />
      
      <main className="flex-1 pb-20 md:pb-0 overflow-y-auto h-screen scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-slate-700">
        {renderView()}
      </main>

      <MobileNav 
        currentView={currentView} 
        onChangeView={setCurrentView} 
        toggleTheme={toggleTheme} 
        isDark={theme === 'dark'}
      />
    </div>
  );
};

export default App;