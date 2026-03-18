// CVS Helpdesk Admin Panel - Modern Edition Script 
  // Add click event listeners 
document.querySelectorAll('.btn-primary, .btn-secondary, .metric-card').forEach(btn => { 
  btn.addEventListener('click', function(e) { 
    // Create ripple effect 
    const ripple = document.createElement('span'); 
    const rect = this.getBoundingClientRect(); 
    const size = Math.max(rect.width, rect.height); 
    const x = e.clientX - rect.left - size / 2; 
    const y = e.clientY - rect.top - size / 2; 
    
    ripple.style.width = ripple.style.height = size + 'px'; 
    ripple.style.left = x + 'px'; 
    ripple.style.top = y + 'px'; 
    ripple.style.position = 'absolute'; 
    ripple.style.borderRadius = '50%'; 
    ripple.style.background = 'rgba(255, 255, 255, 0.6)'; 
    ripple.style.transform = 'scale(0)'; 
    ripple.style.animation = 'ripple 0.6s ease-out'; 
    ripple.style.pointerEvents = 'none'; 
    
    this.style.position = 'relative'; 
    this.style.overflow = 'hidden'; 
    this.appendChild(ripple); 
    
    setTimeout(() => ripple.remove(), 600); 
  }); 
}); 

// Add ripple animation 
const style = document.createElement('style'); 
style.textContent = ` 
  @keyframes ripple { 
    to { 
      transform: scale(4); 
      opacity: 0; 
    } 
  } 
`;

document.head.appendChild(style);

console.log('CVS Admin Panel Loaded - Modern Edition ✨');