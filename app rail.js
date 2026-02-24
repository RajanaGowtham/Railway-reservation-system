// Indian Train Reservation System - Main JavaScript
// B.Tech Final Year Project

class TrainReservationSystem {
  constructor() {
    this.trains = [];
    this.currentPNR = null;
    this.init();
  }

  init() {
    this.loadTrainData();
    this.setupEventListeners();
    this.displayTrainSchedule();
  }

  loadTrainData() {
    this.trains = [
      { number: '12951', name: 'Mumbai Rajdhani', from: 'Mumbai', to: 'Delhi', departure: '16:35', arrival: '08:30', duration: '15h 55m', sleeper: 120, ac3: 180, ac2: 120, ac1: 60, cc: 0 },
      { number: '12301', name: 'Howrah Rajdhani', from: 'Kolkata', to: 'Delhi', departure: '13:05', arrival: '10:05', duration: '21h', sleeper: 200, ac3: 250, ac2: 150, ac1: 80, cc: 0 },
      { number: '12627', name: 'Karnataka Express', from: 'Bangalore', to: 'Delhi', departure: '19:20', arrival: '05:40', duration: '34h 20m', sleeper: 300, ac3: 200, ac2: 100, ac1: 40, cc: 0 },
      { number: '11077', name: 'Jhelum Express', from: 'Pune', to: 'Jammu', departure: '12:05', arrival: '05:40', duration: '41h 35m', sleeper: 400, ac3: 150, ac2: 80, ac1: 30, cc: 0 },
      { number: '16317', name: 'Himsagar Express', from: 'Kanyakumari', to: 'Jammu', departure: '12:15', arrival: '05:40', duration: '65h 25m', sleeper: 500, ac3: 180, ac2: 90, ac1: 35, cc: 0 }
    ];
  }

  setupEventListeners() {
    document.getElementById('bookingForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.searchTrains();
    });

    document.getElementById('checkPnrBtn').addEventListener('click', () => {
      this.checkPNR();
    });

    document.getElementById('pnrInput').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.checkPNR();
      }
    });

    document.getElementById('hamburger').addEventListener('click', () => {
      document.getElementById('nav-menu').classList.toggle('active');
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        e.target.classList.add('active');
        document.getElementById('nav-menu').classList.remove('active');
      });
    });

    document.querySelectorAll('.smooth-scroll').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute('href'));
        target.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  validateBookingForm(from, to, date, name, age) {
    if (!from || !to) {
      alert('Please enter both boarding and destination stations');
      return false;
    }

    if (from.toLowerCase() === to.toLowerCase()) {
      alert('Boarding and destination stations cannot be the same');
      return false;
    }

    if (!date) {
      alert('Please select journey date');
      return false;
    }

    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      alert('Journey date cannot be in the past');
      return false;
    }

    if (!name) {
      alert('Please enter passenger name');
      return false;
    }

    if (!age || age < 1 || age > 120) {
      alert('Please enter a valid age between 1 and 120');
      return false;
    }

    return true;
  }

  searchTrains() {
    const from = document.getElementById('from').value.trim();
    const to = document.getElementById('to').value.trim();
    const date = document.getElementById('journeyDate').value;
    const name = document.getElementById('name').value.trim();
    const age = parseInt(document.getElementById('age').value);
    const trainClass = document.getElementById('class').value;
    const gender = document.getElementById('gender').value;

    if (!this.validateBookingForm(from, to, date, name, age)) {
      return;
    }

    document.getElementById('trainResultsSection').style.display = 'block';
    document.getElementById('loadingSpinner').style.display = 'block';
    document.getElementById('trainResults').innerHTML = '';

    setTimeout(() => {
      document.getElementById('loadingSpinner').style.display = 'none';
      
      const filteredTrains = this.trains.filter(train => 
        train.from.toLowerCase().includes(from.toLowerCase()) && 
        train.to.toLowerCase().includes(to.toLowerCase())
      );

      if (filteredTrains.length === 0) {
        document.getElementById('trainResults').innerHTML = '<p class="no-results">No trains found for this route. Please try different stations.</p>';
        return;
      }

      let resultsHTML = '';
      filteredTrains.forEach(train => {
        const availability = this.getSeatAvailability(train, trainClass);
        const availabilityClass = availability === 'Available' ? '' : (availability === 'Low' ? 'low' : 'full');
        
        resultsHTML += `
          <div class="train-item">
            <div class="train-header">
              <span class="train-name">${train.name}</span>
              <span class="train-number">${train.number}</span>
            </div>
            <div class="train-details">
              <div class="train-detail"><i class="fas fa-clock"></i> ${train.departure} - ${train.arrival}</div>
              <div class="train-detail"><i class="fas fa-hourglass-half"></i> ${train.duration}</div>
              <div class="train-detail"><i class="fas fa-chair"></i> ${trainClass}</div>
            </div>
            <div class="seat-info">
              <span class="seat-availability ${availabilityClass}">${availability}</span>
              <button class="btn-book" onclick="reservationSystem.bookTicket('${train.number}', '${train.name}', '${trainClass}', '${date}', '${name}', ${age}, '${gender}')">
                <i class="fas fa-ticket-alt"></i> Book Now
              </button>
            </div>
          </div>
        `;
      });

      document.getElementById('trainResults').innerHTML = resultsHTML;
    }, 1500);
  }

  getSeatAvailability(train, trainClass) {
    const seats = {
      'Sleeper': train.sleeper,
      '3AC': train.ac3,
      '2AC': train.ac2,
      '1AC': train.ac1,
      'CC': train.cc
    }[trainClass] || 0;

    if (seats > 100) return 'Available';
    if (seats > 0) return 'Low';
    return 'Full';
  }

  bookTicket(trainNumber, trainName, trainClass, date, name, age, gender) {
    const pnr = 'PNR' + Math.floor(Math.random() * 10000000000).toString().padStart(10, '0');
    this.currentPNR = pnr;
    
    const bookingData = {
      pnr,
      trainNumber,
      trainName,
      trainClass,
      date,
      name,
      age,
      gender,
      status: 'Confirmed',
      bookingTime: new Date().toLocaleString()
    };

    this.showConfirmation(bookingData);
  }

  showConfirmation(bookingData) {
    const confirmationDiv = document.getElementById('ticketConfirmation');
    const detailsDiv = document.getElementById('confirmationDetails');
    
    detailsDiv.innerHTML = `
      <div class="confirmation-item"><span class="label">PNR Number:</span> <span class="value">${bookingData.pnr}</span></div>
      <div class="confirmation-item"><span class="label">Train:</span> <span class="value">${bookingData.trainName} (${bookingData.trainNumber})</span></div>
      <div class="confirmation-item"><span class="label">Class:</span> <span class="value">${bookingData.trainClass}</span></div>
      <div class="confirmation-item"><span class="label">Journey Date:</span> <span class="value">${bookingData.date}</span></div>
      <div class="confirmation-item"><span class="label">Passenger:</span> <span class="value">${bookingData.name} (${bookingData.age} yrs, ${bookingData.gender})</span></div>
      <div class="confirmation-item"><span class="label">Status:</span> <span class="value" style="color: #28a745; font-weight: bold;">${bookingData.status}</span></div>
      <div class="confirmation-item"><span class="label">Booking Time:</span> <span class="value">${bookingData.bookingTime}</span></div>
    `;
    
    confirmationDiv.style.display = 'block';
    confirmationDiv.scrollIntoView({ behavior: 'smooth' });
    
    setTimeout(() => {
      if (confirm('Ticket booked successfully! Would you like to check PNR status?')) {
        document.getElementById('pnrInput').value = bookingData.pnr;
        this.checkPNR();
        document.getElementById('pnr').scrollIntoView({ behavior: 'smooth' });
      }
    }, 500);
  }

  checkPNR() {
    const pnrInput = document.getElementById('pnrInput').value.trim();
    const pnrResult = document.getElementById('pnrResult');

    if (!pnrInput || pnrInput.length !== 10 || !/^\d+$/.test(pnrInput)) {
      alert('Please enter a valid 10-digit PNR number');
      return;
    }

    const pnrStatus = Math.random() > 0.2 ? 'Confirmed' : 'Waiting List';
    const coach = ['S1', 'S2', 'S3', 'B1', 'B2', 'A1'][Math.floor(Math.random() * 6)];
    const seatNumber = Math.floor(Math.random() * 72) + 1;
    
    pnrResult.innerHTML = `
      <h3 style="color: #1e3c72; margin-bottom: 0.5rem;">PNR: ${pnrInput}</h3>
      <div class="confirmation-item"><span class="label">Train:</span> <span class="value">Mumbai Rajdhani (12951)</span></div>
      <div class="confirmation-item"><span class="label">Journey:</span> <span class="value">Mumbai → Delhi</span></div>
      <div class="confirmation-item"><span class="label">Date:</span> <span class="value">15 Apr 2025</span></div>
      <div class="confirmation-item"><span class="label">Class:</span> <span class="value">3AC</span></div>
      <div class="confirmation-item"><span class="label">Berth:</span> <span class="value">${coach} - ${seatNumber}</span></div>
      <div class="confirmation-item"><span class="label">Status:</span> <span class="value" style="color: ${pnrStatus === 'Confirmed' ? '#28a745' : '#dc3545'}; font-weight: bold;">${pnrStatus}</span></div>
    `;
    
    pnrResult.style.display = 'block';
  }

  displayTrainSchedule() {
    const scheduleGrid = document.getElementById('scheduleGrid');
    let scheduleHTML = '';

    this.trains.forEach(train => {
      scheduleHTML += `
        <div class="schedule-item">
          <h4><i class="fas fa-train"></i> ${train.name} (${train.number})</h4>
          <p><i class="fas fa-map-marker-alt"></i> ${train.from} → ${train.to}</p>
          <p><i class="fas fa-clock"></i> ${train.departure} - ${train.arrival} (${train.duration})</p>
        </div>
      `;
    });

    scheduleGrid.innerHTML = scheduleHTML;
  }
}

const reservationSystem = new TrainReservationSystem();
window.reservationSystem = reservationSystem;