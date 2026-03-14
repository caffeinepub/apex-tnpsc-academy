import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Testimonial {
    id: bigint;
    isApproved: boolean;
    content: string;
    studentName: string;
    rating: bigint;
    course: string;
}
export type Time = bigint;
export interface StudyMaterial {
    id: bigint;
    title: string;
    subject: string;
    description: string;
    isActive: boolean;
    materialType: string;
}
export interface Batch {
    id: bigint;
    fee: bigint;
    timing: string;
    mode: string;
    seatsAvailable: bigint;
    courseName: string;
    startDate: Time;
}
export interface Announcement {
    id: bigint;
    title: string;
    content: string;
    isImportant: boolean;
    date: Time;
    category: string;
}
export interface Enquiry {
    id: bigint;
    name: string;
    email: string;
    message: string;
    timestamp: Time;
    phone: string;
    course: string;
}
export interface UserProfile {
    name: string;
}
export interface Course {
    id: bigint;
    fee: bigint;
    duration: string;
    name: string;
    description: string;
    isActive: boolean;
    examType: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createAnnouncement(title: string, content: string, category: string, date: Time, isImportant: boolean): Promise<Announcement>;
    createBatch(courseName: string, startDate: Time, timing: string, mode: string, seatsAvailable: bigint, fee: bigint): Promise<Batch>;
    createCourse(name: string, description: string, examType: string, duration: string, fee: bigint): Promise<Course>;
    createStudyMaterial(title: string, subject: string, description: string, materialType: string): Promise<StudyMaterial>;
    createTestimonial(studentName: string, course: string, content: string, rating: bigint): Promise<Testimonial>;
    deleteAnnouncement(id: bigint): Promise<void>;
    deleteBatch(id: bigint): Promise<void>;
    deleteCourse(id: bigint): Promise<void>;
    deleteStudyMaterial(id: bigint): Promise<void>;
    deleteTestimonial(id: bigint): Promise<void>;
    getActiveCourses(): Promise<Array<Course>>;
    getActiveStudyMaterials(): Promise<Array<StudyMaterial>>;
    getAllAnnouncements(): Promise<Array<Announcement>>;
    getAllBatches(): Promise<Array<Batch>>;
    getAllEnquiries(): Promise<Array<Enquiry>>;
    getApprovedTestimonials(): Promise<Array<Testimonial>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitEnquiry(name: string, phone: string, email: string, course: string, message: string): Promise<Enquiry>;
    updateAnnouncement(id: bigint, title: string, content: string, category: string, date: Time, isImportant: boolean): Promise<Announcement>;
    updateBatch(id: bigint, courseName: string, startDate: Time, timing: string, mode: string, seatsAvailable: bigint, fee: bigint): Promise<Batch>;
    updateCourse(id: bigint, name: string, description: string, examType: string, duration: string, fee: bigint, isActive: boolean): Promise<Course>;
    updateStudyMaterial(id: bigint, title: string, subject: string, description: string, materialType: string, isActive: boolean): Promise<StudyMaterial>;
    updateTestimonial(id: bigint, studentName: string, course: string, content: string, rating: bigint, isApproved: boolean): Promise<Testimonial>;
}
