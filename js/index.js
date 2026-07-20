let allContacts = [];
let currentAvatarBase64 = null;
let opIndex = -1;

// color array for unique bg badges
const colors = ["#FF6B6B", "#007bff", "#28a745", "#fa709a", "#6610f2", "#ff0844", "#17a2b8", "#fd7e14", "#20c997"];

// dom elements
const contactName = document.querySelector("#contactName");
const contactPhone = document.querySelector("#contactPhone");
const contactEmail = document.querySelector("#contactEmail");
const contactAddress = document.querySelector("#contactAddress");
const contactGroup = document.querySelector("#contactGroup");
const contactNotes = document.querySelector("#contactNotes");
const isFavorite = document.querySelector("#isFavorite");
const isEmergency = document.querySelector("#isEmergency");
const avatarInput = document.querySelector("#avatarInput");
const avatarPreview = document.querySelector("#avatarPreview");
const avatarIcon = document.querySelector("#avatarIcon");
const searchInput = document.querySelector("#searchInput");
const submitBtn = document.querySelector("#submit");
const contactList = document.querySelector("#contactsContainer");
const modalElement = document.querySelector("#addContactModal");
const totalContacts = document.querySelector(".content #totalContacts");
const total = document.querySelector("#contactsCount");
const favContacts = document.querySelector(".content #favoriteContacts");
const emergencyContacts = document.querySelector(".content #emergencyContacts");
const favSidebarList = document.querySelector("#favSidebarList");
const emergSidebarList = document.querySelector("#emergSidebarList");
const noContacts = document.querySelector("#noContactsPlaceholder");


// event listner for seartch 
searchInput.addEventListener("input", function() {
  display(this.value);
});

// event listner for avatar 
avatarInput.addEventListener("change", function(e) {
  let file = e.target.files[0];
  if(file){
    let reader = new FileReader();
    reader.onload = function(event) {
      currentAvatarBase64 = event.target.result;
      avatarPreview.src = currentAvatarBase64;
      avatarPreview.classList.remove("d-none");
      avatarIcon.classList.add("d-none");
    };
    reader.readAsDataURL(file);
  }
});


//check if there any contacts in local storage 
if(localStorage.getItem("allContacts")){
    allContacts = JSON.parse(localStorage.getItem("allContacts"));
    display();
    updateCounters();
    updateSidebars();
}

//show alerts
function showSuccesAlert(type = "add"){
  let titleText = type === "add" ? "Added" : "Updated";
  let msgText = type === "add" ? "The contact has been added Successfully" : "The contact has been updated Successfully";
  
  Swal.fire({
  title: titleText,
  text: msgText, 
  icon: "success",
  draggable: false,
  showConfirmButton: false, 
  timer: 1500 
  });
}


// Form Validation
function formValidation(element) {
  let regex = {
    contactName: /^[A-Za-z\u0600-\u06FF\s]{3,50}$/, 
    contactPhone: /^01[0125][0-9]{8}$/,
    contactEmail: /^(|[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4})$/
  };

  if (regex[element.id]) {
    if (regex[element.id].test(element.value)) {
      element.classList.add("is-valid");
      element.classList.remove("is-invalid");
      return true;
    } else {
      element.classList.add("is-invalid");
      element.classList.remove("is-valid");
      return false;
    }
  }
  return true;
}

//check validation
contactName.addEventListener("input", function () { formValidation(this); });
contactPhone.addEventListener("input", function () { formValidation(this); });
contactEmail.addEventListener("input", function () { formValidation(this); });


//event listner to Reset modal
modalElement.addEventListener('hidden.bs.modal', function () {
  clearInputs();
  opIndex = -1; 
});

// event listner for submit btn 
submitBtn.addEventListener("click", function () {
  addContact();
});

// add contact
function addContact() { 
  let isNameValid = formValidation(contactName);
  let isPhoneValid = formValidation(contactPhone);
  let isEmailValid = formValidation(contactEmail);

  if (!isNameValid || !isPhoneValid || !isEmailValid) {
    let errorMsg = "";
    if (!isNameValid && !isPhoneValid) {
      errorMsg = "Please enter a valid Name and Phone Number.";
    } else if (!isNameValid) {
      errorMsg = "Please enter a valid Name (3 to 50 characters).";
    } else if (!isPhoneValid) {
      errorMsg = "Please enter a valid Egyptian Phone Number.";
    } else if (!isEmailValid) {
      errorMsg = "Please enter a valid Email Address.";
    }

    Swal.fire({
      icon: "error",
      title: "Oops...",
      text: errorMsg,
    });
    return; 
  }

  // Check for duplicate phone number
  let duplicateContact = allContacts.find((contact, index) => contact.phone === contactPhone.value && index !== opIndex);
  
  if (duplicateContact) {
    Swal.fire({
      icon: "error",
      title: "Duplicate Phone Number",
      text: `A contact with this phone number already exists: ${duplicateContact.name}`,
    });
    return;
  }

  let contactCard = {
    name: contactName.value,
    phone: contactPhone.value,
    email: contactEmail.value,
    address: contactAddress.value,
    group: contactGroup.value,
    notes: contactNotes.value,
    isFavorite: isFavorite.checked,
    isEmergency: isEmergency.checked,
    avatar: currentAvatarBase64
  };

  if (opIndex === -1) {
    allContacts.push(contactCard);
    showSuccesAlert("add");
  } else {
    allContacts.splice(opIndex, 1, contactCard); 
    opIndex = -1; 
    showSuccesAlert("update");
  }
  localStorage.setItem("allContacts", JSON.stringify(allContacts));
  display();
  updateCounters();
  updateSidebars(); 

  let modalElementNode = document.getElementById("addContactModal");
  let myModal = bootstrap.Modal.getInstance(modalElementNode);
  if (myModal) {
    myModal.hide();
  }
  clearInputs(); 
}

//clear inputs
function clearInputs() {
  contactName.value = "";
  contactPhone.value = "";
  contactEmail.value = "";
  contactAddress.value = "";
  
  // Remove validation classes
  contactName.classList.remove("is-valid", "is-invalid");
  contactPhone.classList.remove("is-valid", "is-invalid");
  contactEmail.classList.remove("is-valid", "is-invalid");
  contactGroup.value = "";
  contactNotes.value = "";
  isFavorite.checked = false;
  isEmergency.checked = false;
  avatarInput.value = "";
  currentAvatarBase64 = null;
  avatarPreview.src = "";
  avatarPreview.classList.add("d-none");
  avatarIcon.classList.remove("d-none");
}

// display (add or search)
function display(searchTerm = "") {
  let contact = ``;
  let hasResults = false;
  
  for (let i = 0; i < allContacts.length; i++) {
    let c = allContacts[i];
    
    // Check if  matches search
    let termLower = searchTerm.toLowerCase();
    if (
      c.name.toLowerCase().includes(termLower) || 
      c.phone.includes(searchTerm) ||
      c.email.toLowerCase().includes(termLower) ||
      c.address.toLowerCase().includes(termLower) ||
      c.group.toLowerCase().includes(termLower) ||
      c.notes.toLowerCase().includes(termLower)
    ) {
      hasResults = true;
      let initials = c.name.trim().split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

      // Overlay badges
    let favBadge    = c.isFavorite  ? `<span class="position-absolute top-0 end-0 bg-warning border border-2 border-white rounded-circle d-flex align-items-center justify-content-center" style="width:24px;height:24px;font-size:0.75rem;color:white;transform:translate(25%,-25%)"><i class="fa-solid fa-star"></i></span>` : "";
    let emergBadge  = c.isEmergency ? `<span class="position-absolute bottom-0 end-0 bg-danger border border-2 border-white rounded-circle d-flex align-items-center justify-content-center" style="width:24px;height:24px;font-size:0.75rem;color:white;transform:translate(25%,25%)"><i class="fa-solid fa-heart-pulse"></i></span>` : "";

    // Group badge
    const groupColors = { family:"#1965FE", friends:"#28a745", work:"#5B36F8", other:"#6c757d" };
    let groupBadge = c.group ? `<span class="badge rounded-3 px-2 fw-semibold" style="font-size:0.75rem;background-color:${groupColors[c.group]}22;color:${groupColors[c.group]}">${c.group.charAt(0).toUpperCase()+c.group.slice(1)}</span>` : "";
    let favTagBadge   = c.isFavorite  ? `<span class="badge rounded-3 px-2 fw-semibold d-inline-flex align-items-center gap-1" style="font-size:0.75rem;background-color:rgba(255,193,7,0.1);color:#ffc107"><i class="fa-solid fa-star" style="font-size:0.7rem"></i> Favorite</span>` : "";
    let emergTagBadge = c.isEmergency ? `<span class="badge rounded-3 px-2 fw-semibold d-inline-flex align-items-center gap-1" style="font-size:0.75rem;background-color:rgba(220,53,69,0.1);color:#dc3545"><i class="fa-solid fa-heart-pulse" style="font-size:0.7rem"></i> Emergency</span>` : "";

    // Fav and Emerg button 
    let favBtnClass   = c.isFavorite  ? "btn-fav active bg-warning bg-opacity-10 text-warning" : "btn-fav text-muted";
    let emergBtnClass = c.isEmergency ? "btn-emerg active bg-danger bg-opacity-10 text-danger"  : "btn-emerg text-muted";
    
    contact += `<div class="col-12 col-md-6">
              <div class="card border-0 shadow-sm rounded-4 contact-card h-100 overflow-hidden">
                <div class="card-body p-4">
                  <div class="d-flex align-items-start gap-3">
                    <div class="position-relative flex-shrink-0">
                      <div class="avatar-box rounded-3 d-flex align-items-center justify-content-center text-white fw-bold overflow-hidden" style="width:60px;height:60px;background-color:${colors[i % colors.length]};font-size:1.2rem;border-radius:16px!important;">
                        ${c.avatar ? `<img src="${c.avatar}" style="width:100%;height:100%;object-fit:cover;">` : initials}
                      </div>
                      ${favBadge}
                      ${emergBadge}
                    </div>
                    <div class="flex-grow-1 min-w-0">
                      <h5 class="fw-bold text-dark mb-2 text-truncate" style="font-size:1.15rem;">${c.name}</h5>
                      <div class="d-flex align-items-center gap-2 text-muted small text-truncate">
                        <span class="d-inline-flex align-items-center justify-content-center bg-info bg-opacity-10 text-info rounded p-1" style="width:24px;height:24px;border-radius:6px!important;">
                          <i class="fa-solid fa-phone" style="font-size:0.8rem;"></i>
                        </span>
                        <span class="fw-semibold">${c.phone}</span>
                      </div>
                    </div>
                  </div>

                  <div class="d-flex flex-column gap-2 mt-3">
                    ${c.email ? `<div class="d-flex align-items-center gap-2 text-muted small text-truncate">
                      <span class="d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded p-1" style="width:24px;height:24px;border-radius:6px!important;">
                        <i class="fa-solid fa-envelope" style="font-size:0.8rem;"></i>
                      </span>
                      <span>${c.email}</span>
                    </div>` : ""}
                    ${c.address ? `<div class="d-flex align-items-center gap-2 text-muted small text-truncate">
                      <span class="d-inline-flex align-items-center justify-content-center bg-success bg-opacity-10 text-success rounded p-1" style="width:24px;height:24px;border-radius:6px!important;">
                        <i class="fa-solid fa-location-dot" style="font-size:0.8rem;"></i>
                      </span>
                      <span>${c.address}</span>
                    </div>` : ""}
                  </div>

                  <div class="d-flex gap-2 mt-3 flex-wrap">
                    ${groupBadge}
                    ${favTagBadge}
                    ${emergTagBadge}
                  </div>
                </div>

                <div class="card-footer bg-transparent border-top border-light py-3 px-4 d-flex align-items-center justify-content-between">
                  <div class="d-flex gap-2">
                    <a href="tel:${c.phone}" class="btn p-0 d-flex align-items-center justify-content-center bg-success bg-opacity-10 text-success" style="width:34px;height:34px;border-radius:8px;">
                      <i class="fa-solid fa-phone" style="font-size:0.85rem;"></i>
                    </a>
                    ${c.email ? `<a href="mailto:${c.email}" class="btn p-0 d-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary" style="width:34px;height:34px;border-radius:8px;">
                      <i class="fa-solid fa-envelope" style="font-size:0.85rem;"></i>
                    </a>` : ""}
                  </div>
                  <div class="d-flex gap-1 align-items-center">
                    <button class="btn btn-action-icon ${favBtnClass}" onclick="toggleStatus(${i}, 'isFavorite')">
                      <i class="fa-solid fa-star"></i>
                    </button>
                    <button class="btn btn-action-icon ${emergBtnClass}" onclick="toggleStatus(${i}, 'isEmergency')">
                      <i class="fa-solid fa-heart-pulse"></i>
                    </button>
                    <button class="btn btn-action-icon btn-edit text-muted" onclick="updateContact(${i})">
                      <i class="fa-solid fa-pencil"></i>
                    </button>
                    <button class="btn btn-action-icon btn-delete text-muted" onclick="deleteContact(${i})">
                      <i class="fa-solid fa-trash-can"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>`;
    } 
  } 

  if (!hasResults && allContacts.length > 0) {
    contactList.innerHTML = `<div class="col-12 text-center text-muted mt-5">No contacts matching "${searchTerm}"</div>`;
    noContacts.classList.add("d-none");
    noContacts.classList.remove("d-flex");
  } else if (allContacts.length === 0) {
    noContacts.classList.remove("d-none");
    noContacts.classList.add("d-flex");
    contactList.innerHTML = "";
  } else {
    noContacts.classList.add("d-none");
    noContacts.classList.remove("d-flex");
    contactList.innerHTML = contact;
  }
}

//toggle state
function toggleStatus(index, propertyName) {
  allContacts[index][propertyName] = !allContacts[index][propertyName];
  localStorage.setItem("allContacts", JSON.stringify(allContacts));
  display();
  updateCounters();
  updateSidebars();
}

//update counters
function updateCounters() {
  totalContacts.innerHTML = allContacts.length;
  total.innerHTML=allContacts.length;
  favContacts.innerHTML = allContacts.filter(c => c.isFavorite).length;
  emergencyContacts.innerHTML = allContacts.filter(c => c.isEmergency).length;
}

//iupdate sidebar
function updateSidebars() {
  let favList = allContacts.filter(c => c.isFavorite);
  let emergList = allContacts.filter(c => c.isEmergency);  

  if (favList.length === 0) {
    favSidebarList.innerHTML = `<p class="text-muted small text-center m-0">No favorites yet</p>`;
  } else {
    let favHTML = ``;
    for (let i = 0; i < favList.length; i++) {
      let c = favList[i];
      let initials = c.name.trim().split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
      favHTML += `<div class="sidebar-contact-item d-flex align-items-center gap-3 p-2 rounded-4 border border-light">
                <div class="avatar-box rounded-3 d-flex align-items-center justify-content-center text-white fw-bold overflow-hidden" style="width:40px;height:40px;background-color:${colors[i % colors.length]};font-size:0.9rem;flex-shrink:0;border-radius:10px!important;">
                  ${c.avatar ? `<img src="${c.avatar}" style="width:100%;height:100%;object-fit:cover;">` : initials}
                </div>
                <div class="flex-grow-1 min-w-0">
                  <h6 class="fw-bold mb-0 text-dark text-truncate" style="font-size:0.85rem;">${c.name}</h6>
                  <small class="text-muted text-truncate d-block" style="font-size:0.75rem;">${c.phone}</small>
                </div>
                <a href="tel:${c.phone}" class="btn p-0 d-flex align-items-center justify-content-center bg-success bg-opacity-10 text-success rounded-3" style="width:32px;height:32px;">
                  <i class="fa-solid fa-phone" style="font-size:0.8rem;"></i>
                </a>
              </div>`;
    }
    favSidebarList.innerHTML = favHTML;
  }

  if (emergList.length === 0) {
    emergSidebarList.innerHTML = `<p class="text-muted small text-center m-0">No emergency contacts yet</p>`;
  } else {
    let emergHTML = ``;
    for (let i = 0; i < emergList.length; i++) {
      let c = emergList[i];
      let initials = c.name.trim().split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
      emergHTML += `<div class="sidebar-contact-item d-flex align-items-center gap-3 p-2 rounded-4 border border-light">
                <div class="avatar-box rounded-3 d-flex align-items-center justify-content-center text-white fw-bold overflow-hidden" style="width:40px;height:40px;background-color:${colors[i % colors.length]};font-size:0.9rem;flex-shrink:0;border-radius:10px!important;">
                  ${c.avatar ? `<img src="${c.avatar}" style="width:100%;height:100%;object-fit:cover;">` : initials}
                </div>
                <div class="flex-grow-1 min-w-0">
                  <h6 class="fw-bold mb-0 text-dark text-truncate" style="font-size:0.85rem;">${c.name}</h6>
                  <small class="text-muted text-truncate d-block" style="font-size:0.75rem;">${c.phone}</small>
                </div>
                <a href="tel:${c.phone}" class="btn p-0 d-flex align-items-center justify-content-center bg-danger bg-opacity-10 text-danger rounded-3" style="width:32px;height:32px;">
                  <i class="fa-solid fa-phone" style="font-size:0.8rem;"></i>
                </a>
              </div>`;
    }
    emergSidebarList.innerHTML = emergHTML;
  }
}

//delete contact
function deleteContact(index){
  Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    draggable: false,
    showCancelButton: true, 
    confirmButtonText: "Yes, delete it!", 
    cancelButtonText: "Cancel", 
    confirmButtonColor: "#d33", 
    cancelButtonColor: "#6c757d",
  }).then((result) => {
    if (result.isConfirmed) {
      allContacts.splice(index, 1);
      localStorage.setItem("allContacts", JSON.stringify(allContacts));
      display();
      updateCounters();
      updateSidebars();
      showSuccesAlert();
    }
  });
}


//update contact
function updateContact(index){
  opIndex = index;
  c=allContacts[index];
  contactName.value=c.name;
  contactPhone.value=c.phone;
  contactEmail.value=c.email;
  contactAddress.value=c.address;
  contactNotes.value=c.notes;
  contactGroup.value=c.group;
  isFavorite.checked=c.isFavorite;
  isEmergency.checked=c.isEmergency;
  currentAvatarBase64 = c.avatar || null;
  
  if (currentAvatarBase64) {
    avatarPreview.src = currentAvatarBase64;
    avatarPreview.classList.remove("d-none");
    avatarIcon.classList.add("d-none");
  } else {
    avatarPreview.src = "";
    avatarPreview.classList.add("d-none");
    avatarIcon.classList.remove("d-none");
  }

  let modalElement = document.getElementById("addContactModal");
  let myModal = bootstrap.Modal.getOrCreateInstance(modalElement); 
  myModal.show();
}
