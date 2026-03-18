// Flow Manager Class 
class FlowManager { constructor() { this.flows = this.loadFlows(); this.initializeEventListeners(); } 

// Load flows from memory (simulating persistence) 
loadFlows() { const defaultFlows = [ { id: 1, title: 'Account Verification v3.1', subtitle: 'Identity Check v2.0', status: 'active', category: 'verification', usedCount: 234, avgTime: '2.1 min', lastEdit: '13.23 hours ago', published: false }, { id: 2, title: 'Email Verification Flow', subtitle: 'Two-Factor Authentication v1.5', status: 'draft', category: 'verification', usedCount: 89, avgTime: '1.5 min', lastEdit: '2 days ago', published: false }, {
id: 3, title: 'Login Issues v4.2', subtitle: 'Payment Processing v2.1', status: 'active', category: 'troubleshooting', usedCount: 299, avgTime: '8 min', lastEdit: '113 hours ago', published: true }, { id: 4, title: 'Password Reset Flow', subtitle: 'Secure Recovery v3.0', status: 'active', category: 'troubleshooting', usedCount: 456, avgTime: '4.3 min', lastEdit: '5 hours ago', published: true }, { id: 5, title: 'Connection Timeout Handler', subtitle: 'Network Diagnostics v1.8', status: 'draft', category: 'troubleshooting', usedCount: 67, avgTime: '6.7 min', lastEdit: '1 day ago', published: false } ]; return defaultFlows; } 
// Initialize all event listeners 
initializeEventListeners() { 
  // Search functionality 
  const searchInput = document.getElementById('searchInput'); if (searchInput) {
searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value)); } 

// Action buttons on flow cards 
document.querySelectorAll('.action-btn').forEach(btn => { btn.addEventListener('click', (e) => { e.preventDefault(); const action = btn.dataset.action; const flowCard = btn.closest('.flow-card'); const flowTitle = flowCard.querySelector('.flow-title').textContent.trim(); this.handleAction(action, flowTitle, flowCard); }); }); 

// Bottom action buttons 
const createBtn = document.querySelector('.btn-primary'); if (createBtn) { createBtn.addEventListener('click', () => this.createNewFlow()); } const secondaryBtns = document.querySelectorAll('.bottom-actions .btn-secondary'); secondaryBtns.forEach(btn => { btn.addEventListener('click', (e) => { const text = btn.textContent.trim(); if (text.includes('IMPORT')) { this.handleImport(); } else if (text.includes('EXPORT')) { this.handleExport(); } }); }); 

// Filter and date range buttons 
const filterBtn = document.querySelector('.filter-btn'); const dateRangeBtn = document.querySelector('.date-range-btn'); if (filterBtn) { filterBtn.addEventListener('click', () => { this.showToast('Filter menu coming soon', 'success'); });
} if (dateRangeBtn) { dateRangeBtn.addEventListener('click', () => { this.showToast('Date range picker coming soon', 'success'); }); } 
// Add ripple effect to all clickable elements 
this.addRippleEffect(); } 
// Handle search functionality 
handleSearch(query) { const flowCards = document.querySelectorAll('.flow-card'); const searchTerm = query.toLowerCase(); flowCards.forEach(card => { const title = card.querySelector('.flow-title').textContent.toLowerCase(); const subtitle = card.querySelector('.flow-subtitle').textContent.toLowerCase(); if (title.includes(searchTerm) || subtitle.includes(searchTerm)) { card.style.display = 'block'; card.style.animation = 'fadeInUp 0.3s ease'; } else { card.style.display = 'none'; } }); 
// Show message if no results 
if (query && !Array.from(flowCards).some(card => card.style.display !== 'none')) { this.showToast('No flows found matching your search', 'error'); } } 
// Handle different actions 
handleAction(action, flowTitle, flowCard) { switch (action) { case 'edit': this.editFlow(flowTitle);
break; case 'stats': this.viewStats(flowTitle); break; case 'duplicate': this.duplicateFlow(flowTitle); break; case 'delete': this.deleteFlow(flowTitle, flowCard); break; case 'archive': this.archiveFlow(flowTitle); break; case 'publish': this.publishFlow(flowTitle, flowCard); break; default: this.showToast(`Action "${action}" not implemented yet`, 'error'); } } 
// Edit flow 
editFlow(flowTitle) { this.showToast(`Opening editor for: ${flowTitle}`, 'success'); 
// Here you would navigate to the editor view 
setTimeout(() => { console.log('Navigating to editor...'); }, 500); } 
// View stats 
viewStats(flowTitle) { this.showToast(`Loading statistics for: ${flowTitle}`, 'success'); } 
// Duplicate flow 
duplicateFlow(flowTitle) { this.showToast(`Duplicating flow: ${flowTitle}`, 'success'); } 
// Archive flow 
archiveFlow(flowTitle) {
this.showToast(`Archiving flow: ${flowTitle}`, 'success'); } 
// Publish flow 
publishFlow(flowTitle, flowCard) { const badge = flowCard.querySelector('.status-badge'); if (badge && badge.classList.contains('status-draft')) { badge.textContent = 'ACTIVE'; badge.classList.remove('status-draft'); badge.classList.add('status-active'); this.showToast(`Published: ${flowTitle}`, 'success'); } else { this.showToast(`Flow already published: ${flowTitle}`, 'error'); } } 
// Delete flow with confirmation 
deleteFlow(flowTitle, flowCard) { this.showModal( 'Delete Flow', `Are you sure you want to delete "${flowTitle}"? This action cannot be undone.`, () => { 
  // Animate card removal 
  flowCard.style.animation = 'fadeOut 0.3s ease'; setTimeout(() => { flowCard.remove(); this.showToast(`Deleted: ${flowTitle}`, 'success'); }, 300); } ); } 
  // Create new flow 
  createNewFlow() { this.showToast('Opening flow creator...', 'success'); 
  // Navigate to creation view 
  setTimeout(() => { console.log('Navigating to flow creator...'); }, 500); } 
  // Handle import
handleImport() { const input = document.createElement('input'); input.type = 'file'; input.accept = '.json'; input.onchange = (e) => { const file = e.target.files[0]; if (file) { const reader = new FileReader(); reader.onload = (event) => { try { const data = JSON.parse(event.target.result); this.showToast(`Imported ${data.length || 1} flow(s) successfully`, 'success'); } catch (error) { this.showToast('Invalid JSON file', 'error'); } }; reader.readAsText(file); } }; input.click(); } 
// Handle export 
handleExport() { const dataStr = JSON.stringify(this.flows, null, 2); const dataBlob = new Blob([dataStr], { type: 'application/json' }); const url = URL.createObjectURL(dataBlob); const link = document.createElement('a'); link.href = url; link.download = 'cvs-flows-export.json'; link.click(); URL.revokeObjectURL(url); this.showToast('Flows exported successfully', 'success'); } 
// Show toast notification 
showToast(message, type = 'success') { 
  // Remove existing toasts 
  const existingToasts = document.querySelectorAll('.toast'); existingToasts.forEach(toast => toast.remove()); const toast = document.createElement('div');
toast.className = `toast toast-${type}`; toast.innerHTML = ` <span class="toast-icon">${type === 'success' ? '✓' : '⚠'}</span> <span class="toast-message">${message}</span> `; document.body.appendChild(toast); setTimeout(() => { toast.remove(); }, 3000); } 
// Show modal dialog 
showModal(title, message, onConfirm) { const backdrop = document.createElement('div'); backdrop.className = 'modal-backdrop'; backdrop.innerHTML = ` <div class="modal"> <div class="modal-header">${title}</div> <div class="modal-body">${message}</div> <div class="modal-actions"> <button class="modal-btn modal-btn-cancel">Cancel</button> <button class="modal-btn modal-btn-confirm">Confirm</button> </div> </div> `; document.body.appendChild(backdrop); const cancelBtn = backdrop.querySelector('.modal-btn-cancel'); const confirmBtn = backdrop.querySelector('.modal-btn-confirm'); const closeModal = () => { backdrop.style.animation = 'fadeOut 0.3s ease'; setTimeout(() => backdrop.remove(), 300); }; cancelBtn.addEventListener('click', closeModal); confirmBtn.addEventListener('click', () => { if (onConfirm) onConfirm(); closeModal();
}); backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); }); } 
// Add ripple effect to buttons 
addRippleEffect() { const addRipple = (e) => { const button = e.currentTarget; const ripple = document.createElement('span'); const rect = button.getBoundingClientRect(); const size = Math.max(rect.width, rect.height); const x = e.clientX - rect.left - size / 2; const y = e.clientY - rect.top - size / 2; ripple.style.width = ripple.style.height = size + 'px'; ripple.style.left = x + 'px'; ripple.style.top = y + 'px'; ripple.style.position = 'absolute'; ripple.style.borderRadius = '50%'; ripple.style.background = 'rgba(255, 255, 255, 0.6)'; ripple.style.transform = 'scale(0)'; ripple.style.animation = 'ripple 0.6s ease-out'; ripple.style.pointerEvents = 'none'; button.style.position = 'relative'; button.style.overflow = 'hidden'; button.appendChild(ripple); setTimeout(() => ripple.remove(), 600); }; document.querySelectorAll('button, .flow-card').forEach(el => { el.addEventListener('click', addRipple); }); 
// Add ripple animation 
const style = document.createElement('style'); style.textContent = ` @keyframes ripple { to {
transform: scale(4); opacity: 0; } } @keyframes fadeOut { to { opacity: 0; transform: translateY(20px); } } `; document.head.appendChild(style); } } 
// Initialize the Flow Manager when DOM is ready 
document.addEventListener('DOMContentLoaded', () => { const flowManager = new FlowManager(); console.log('CVS Flow Manager initialized ✨'); });