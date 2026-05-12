
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { SubProject } from '@/lib/types';
import { saveToLocalStorage, loadFromLocalStorage, STORAGE_KEYS } from '@/lib/localStorage';

type SubProjectContextType = {
  subProjects: SubProject[];
  addSubProject: (subProject: SubProject) => void;
  updateSubProject: (subProject: SubProject) => void;
  deleteSubProjects: (subProjectIds: string[]) => void;
  clearAllSubProjects: () => void;
};

const SubProjectContext = createContext<SubProjectContextType | undefined>(undefined);

export function SubProjectProvider({ children }: { children: ReactNode }) {
  const [subProjects, setSubProjects] = useState<SubProject[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load sub-projects from localStorage on component mount
  useEffect(() => {
    const savedSubProjects = loadFromLocalStorage(STORAGE_KEYS.SUB_PROJECTS, []);
    setSubProjects(savedSubProjects);
    setIsLoaded(true);
  }, []);

  // Save sub-projects to localStorage whenever sub-projects change (but not on initial load)
  useEffect(() => {
    if (isLoaded) {
      saveToLocalStorage(STORAGE_KEYS.SUB_PROJECTS, subProjects);
    }
  }, [subProjects, isLoaded]);
  
  const addSubProject = (subProject: SubProject) => {
    setSubProjects(prev => [subProject, ...prev]);
  };

  const updateSubProject = (updatedSubProject: SubProject) => {
    setSubProjects(prev => prev.map(sp => (sp.id === updatedSubProject.id ? updatedSubProject : sp)));
  };

  const deleteSubProjects = (subProjectIds: string[]) => {
    const idSet = new Set(subProjectIds);
    setSubProjects(prev => prev.filter(sp => !idSet.has(sp.id)));
  };

  const clearAllSubProjects = () => {
    setSubProjects([]);
  };

  const value = { subProjects, addSubProject, updateSubProject, deleteSubProjects, clearAllSubProjects };
  
  return <SubProjectContext.Provider value={value}>{children}</SubProjectContext.Provider>;
}

export function useSubProjects() {
  const context = useContext(SubProjectContext);
  if (context === undefined) {
    throw new Error('useSubProjects must be used within a SubProjectProvider');
  }
  return context;
}
