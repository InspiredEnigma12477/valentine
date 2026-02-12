
export enum CaseStep {
  FILE = 1,
  COMPLAINT = 2,
  SYMPTOMS = 3,
  ASSESSMENT = 4,
  RECOMMENDATION = 5,
  APPROVED = 6,
  REJECTED = 7
}

export interface PatientData {
  name: string;
  doctor: string;
  caseId: string;
  date: string;
}
