import Array "mo:core/Array";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Type
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Operations
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Entities
  type Course = {
    id : Nat;
    name : Text;
    description : Text;
    examType : Text;
    duration : Text;
    fee : Nat;
    isActive : Bool;
  };

  type Announcement = {
    id : Nat;
    title : Text;
    content : Text;
    category : Text;
    date : Time.Time;
    isImportant : Bool;
  };

  type StudyMaterial = {
    id : Nat;
    title : Text;
    subject : Text;
    description : Text;
    materialType : Text;
    isActive : Bool;
  };

  type Batch = {
    id : Nat;
    courseName : Text;
    startDate : Time.Time;
    timing : Text;
    mode : Text;
    seatsAvailable : Nat;
    fee : Nat;
  };

  type Enquiry = {
    id : Nat;
    name : Text;
    phone : Text;
    email : Text;
    course : Text;
    message : Text;
    timestamp : Time.Time;
  };

  type Testimonial = {
    id : Nat;
    studentName : Text;
    course : Text;
    content : Text;
    rating : Nat;
    isApproved : Bool;
  };

  // Storage
  let courses = Map.empty<Nat, Course>();
  let announcements = Map.empty<Nat, Announcement>();
  let studyMaterials = Map.empty<Nat, StudyMaterial>();
  let batches = Map.empty<Nat, Batch>();
  let enquiries = Map.empty<Nat, Enquiry>();
  let testimonials = Map.empty<Nat, Testimonial>();

  // ID Counters
  var courseIdCounter = 0;
  var announcementIdCounter = 0;
  var studyMaterialIdCounter = 0;
  var batchIdCounter = 0;
  var enquiryIdCounter = 0;
  var testimonialIdCounter = 0;

  // Course Operations
  public shared ({ caller }) func createCourse(name : Text, description : Text, examType : Text, duration : Text, fee : Nat) : async Course {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create courses");
    };
    let id = courseIdCounter;
    let course : Course = {
      id;
      name;
      description;
      examType;
      duration;
      fee;
      isActive = true;
    };
    courses.add(id, course);
    courseIdCounter += 1;
    course;
  };

  public shared ({ caller }) func updateCourse(id : Nat, name : Text, description : Text, examType : Text, duration : Text, fee : Nat, isActive : Bool) : async Course {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update courses");
    };
    switch (courses.get(id)) {
      case (null) { Runtime.trap("Course not found") };
      case (?_) {
        let updatedCourse : Course = {
          id;
          name;
          description;
          examType;
          duration;
          fee;
          isActive;
        };
        courses.add(id, updatedCourse);
        updatedCourse;
      };
    };
  };

  public shared ({ caller }) func deleteCourse(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete courses");
    };
    if (not courses.containsKey(id)) {
      Runtime.trap("Course not found");
    };
    courses.remove(id);
  };

  public query ({ caller }) func getActiveCourses() : async [Course] {
    let activeCourses = courses.values().filter(func(course) { course.isActive });
    activeCourses.toArray();
  };

  // Announcement Operations
  public shared ({ caller }) func createAnnouncement(title : Text, content : Text, category : Text, date : Time.Time, isImportant : Bool) : async Announcement {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create announcements");
    };
    let id = announcementIdCounter;
    let announcement : Announcement = {
      id;
      title;
      content;
      category;
      date;
      isImportant;
    };
    announcements.add(id, announcement);
    announcementIdCounter += 1;
    announcement;
  };

  public shared ({ caller }) func updateAnnouncement(id : Nat, title : Text, content : Text, category : Text, date : Time.Time, isImportant : Bool) : async Announcement {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update announcements");
    };
    switch (announcements.get(id)) {
      case (null) { Runtime.trap("Announcement not found") };
      case (?_) {
        let updatedAnnouncement : Announcement = {
          id;
          title;
          content;
          category;
          date;
          isImportant;
        };
        announcements.add(id, updatedAnnouncement);
        updatedAnnouncement;
      };
    };
  };

  public shared ({ caller }) func deleteAnnouncement(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete announcements");
    };
    if (not announcements.containsKey(id)) {
      Runtime.trap("Announcement not found");
    };
    announcements.remove(id);
  };

  public query ({ caller }) func getAllAnnouncements() : async [Announcement] {
    announcements.values().toArray();
  };

  // Study Material Operations
  public shared ({ caller }) func createStudyMaterial(title : Text, subject : Text, description : Text, materialType : Text) : async StudyMaterial {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create study materials");
    };
    let id = studyMaterialIdCounter;
    let material : StudyMaterial = {
      id;
      title;
      subject;
      description;
      materialType;
      isActive = true;
    };
    studyMaterials.add(id, material);
    studyMaterialIdCounter += 1;
    material;
  };

  public shared ({ caller }) func updateStudyMaterial(id : Nat, title : Text, subject : Text, description : Text, materialType : Text, isActive : Bool) : async StudyMaterial {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update study materials");
    };
    switch (studyMaterials.get(id)) {
      case (null) { Runtime.trap("Study material not found") };
      case (?_) {
        let updatedMaterial : StudyMaterial = {
          id;
          title;
          subject;
          description;
          materialType;
          isActive;
        };
        studyMaterials.add(id, updatedMaterial);
        updatedMaterial;
      };
    };
  };

  public shared ({ caller }) func deleteStudyMaterial(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete study materials");
    };
    if (not studyMaterials.containsKey(id)) {
      Runtime.trap("Study material not found");
    };
    studyMaterials.remove(id);
  };

  public query ({ caller }) func getActiveStudyMaterials() : async [StudyMaterial] {
    let activeMaterials = studyMaterials.values().filter(func(material) { material.isActive });
    activeMaterials.toArray();
  };

  // Batch Operations
  public shared ({ caller }) func createBatch(courseName : Text, startDate : Time.Time, timing : Text, mode : Text, seatsAvailable : Nat, fee : Nat) : async Batch {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create batches");
    };
    let id = batchIdCounter;
    let batch : Batch = {
      id;
      courseName;
      startDate;
      timing;
      mode;
      seatsAvailable;
      fee;
    };
    batches.add(id, batch);
    batchIdCounter += 1;
    batch;
  };

  public shared ({ caller }) func updateBatch(id : Nat, courseName : Text, startDate : Time.Time, timing : Text, mode : Text, seatsAvailable : Nat, fee : Nat) : async Batch {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update batches");
    };
    switch (batches.get(id)) {
      case (null) { Runtime.trap("Batch not found") };
      case (?_) {
        let updatedBatch : Batch = {
          id;
          courseName;
          startDate;
          timing;
          mode;
          seatsAvailable;
          fee;
        };
        batches.add(id, updatedBatch);
        updatedBatch;
      };
    };
  };

  public shared ({ caller }) func deleteBatch(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete batches");
    };
    if (not batches.containsKey(id)) {
      Runtime.trap("Batch not found");
    };
    batches.remove(id);
  };

  public query ({ caller }) func getAllBatches() : async [Batch] {
    batches.values().toArray();
  };

  // Enquiry Operations
  public shared ({ caller }) func submitEnquiry(name : Text, phone : Text, email : Text, course : Text, message : Text) : async Enquiry {
    let id = enquiryIdCounter;
    let enquiry : Enquiry = {
      id;
      name;
      phone;
      email;
      course;
      message;
      timestamp = Time.now();
    };
    enquiries.add(id, enquiry);
    enquiryIdCounter += 1;
    enquiry;
  };

  public query ({ caller }) func getAllEnquiries() : async [Enquiry] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all enquiries");
    };
    enquiries.values().toArray();
  };

  // Testimonial Operations
  public shared ({ caller }) func createTestimonial(studentName : Text, course : Text, content : Text, rating : Nat) : async Testimonial {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create testimonials");
    };
    let id = testimonialIdCounter;
    let testimonial : Testimonial = {
      id;
      studentName;
      course;
      content;
      rating;
      isApproved = false;
    };
    testimonials.add(id, testimonial);
    testimonialIdCounter += 1;
    testimonial;
  };

  public shared ({ caller }) func updateTestimonial(id : Nat, studentName : Text, course : Text, content : Text, rating : Nat, isApproved : Bool) : async Testimonial {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update testimonials");
    };
    switch (testimonials.get(id)) {
      case (null) { Runtime.trap("Testimonial not found") };
      case (?_) {
        let updatedTestimonial : Testimonial = {
          id;
          studentName;
          course;
          content;
          rating;
          isApproved;
        };
        testimonials.add(id, updatedTestimonial);
        updatedTestimonial;
      };
    };
  };

  public shared ({ caller }) func deleteTestimonial(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete testimonials");
    };
    if (not testimonials.containsKey(id)) {
      Runtime.trap("Testimonial not found");
    };
    testimonials.remove(id);
  };

  public query ({ caller }) func getApprovedTestimonials() : async [Testimonial] {
    let approvedTestimonials = testimonials.values().filter(func(testimonial) { testimonial.isApproved });
    approvedTestimonials.toArray();
  };
};
