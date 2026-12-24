import { createRepository } from "../repositories/baseRepository";
export const USE_MOCK_DATA = true; // false => use real API repositories
export const patientService = createRepository("patients");
export const doctorService = createRepository("doctors");
export const appointmentService = createRepository("appointments");
export const prescriptionService = createRepository("prescriptions");
export const invoiceService = createRepository("invoices");
