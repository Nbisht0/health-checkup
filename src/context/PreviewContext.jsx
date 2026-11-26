import { createContext, useContext, useMemo, useState } from 'react';
import { DEMO_PATIENTS } from '../utils/demoData.js';

const PreviewContext = createContext(null);

export function PreviewProvider({ children }) {
  const [selectedPatientId, setSelectedPatientId] = useState(DEMO_PATIENTS[0].id);
  const [patientLargeText, setPatientLargeText] = useState(false);

  const selectedPatient = useMemo(() => {
    return (
      DEMO_PATIENTS.find((patient) => patient.id === selectedPatientId) ||
      DEMO_PATIENTS[0]
    );
  }, [selectedPatientId]);

  const value = useMemo(
    () => ({
      selectedPatientId,
      setSelectedPatientId,
      selectedPatient,
      patientLargeText,
      setPatientLargeText,
    }),
    [selectedPatientId, selectedPatient, patientLargeText]
  );

  return <PreviewContext.Provider value={value}>{children}</PreviewContext.Provider>;
}

export function usePreview() {
  const context = useContext(PreviewContext);
  if (!context) {
    throw new Error('usePreview must be used within PreviewProvider');
  }
  return context;
}
