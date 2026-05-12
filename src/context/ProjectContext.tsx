
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { Project } from '@/lib/types';
import { saveToLocalStorage, loadFromLocalStorage, STORAGE_KEYS } from '@/lib/localStorage';

type ProjectContextType = {
  projects: Project[];
  addProject: (project: Project) => void;
  updateProject: (project: Project) => void;
  deleteProjects: (projectIds: string[]) => void;
  clearAllProjects: () => void;
};

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load projects from localStorage on component mount
  useEffect(() => {
    const savedProjects = loadFromLocalStorage(STORAGE_KEYS.PROJECTS, []);
    setProjects(savedProjects);
    setIsLoaded(true);
  }, []);

  // Save projects to localStorage whenever projects change (but not on initial load)
  useEffect(() => {
    if (isLoaded) {
      saveToLocalStorage(STORAGE_KEYS.PROJECTS, projects);
    }
  }, [projects, isLoaded]);
  
  const addProject = (project: Project) => {
    setProjects(prev => [project, ...prev]);
  };

  const updateProject = (updatedProject: Project) => {
    setProjects(prev => prev.map(p => (p.id === updatedProject.id ? updatedProject : p)));
  };

  const deleteProjects = (projectIds: string[]) => {
    const idSet = new Set(projectIds);
    setProjects(prev => prev.filter(p => !idSet.has(p.id)));
  };

  const clearAllProjects = () => {
    setProjects([]);
  };

  const value = { projects, addProject, updateProject, deleteProjects, clearAllProjects };
  
  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProjects() {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error('useProjects must be used within a ProjectProvider');
  }
  return context;
}
