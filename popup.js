// Popup script to handle UI interactions
let scrapedData = [];

document.addEventListener('DOMContentLoaded', () => {
  const urlInput = document.getElementById('shopeeUrl');
  const maxPagesInput = document.getElementById('maxPages');
  const scrapeBtn = document.getElementById('scrapeBtn');
  const exportBtn = document.getElementById('exportBtn');
  const statusDiv = document.getElementById('status');
  const progressBar = document.getElementById('progressBar');
  const progressFill = document.getElementById('progressFill');
  const estimatedTimeSpan = document.getElementById('estimatedTime');
  
  // Update estimated time when maxPages changes
  maxPagesInput.addEventListener('input', () => {
    const pages = parseInt(maxPagesInput.value) || 10;
    const seconds = pages * 7; // 7 seconds per page (wait + scroll)
    
    if (seconds < 60) {
      estimatedTimeSpan.textContent = `${seconds} detik`;
    } else {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;
      estimatedTimeSpan.textContent = `${minutes} menit ${remainingSeconds} detik`;
    }
  });
  
  // Try to get current tab URL
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0] && tabs[0].url && tabs[0].url.includes('shopee.co.id')) {
      urlInput.value = tabs[0].url;
    }
  });
  
  // Scrape button click handler
  scrapeBtn.addEventListener('click', async () => {
    const url = urlInput.value.trim();
    const maxPages = parseInt(maxPagesInput.value) || 10;
    
    // Validate URL
    if (!url) {
      showStatus('error', 'Silakan masukkan URL produk Shopee!');
      return;
    }
    
    if (!url.includes('shopee.co.id')) {
      showStatus('error', 'URL harus dari shopee.co.id!');
      return;
    }
    
    // Check if URL matches product pattern
    if (!url.match(/shopee\.co\.id\/.*-i\.\d+\.\d+/)) {
      showStatus('error', 'Format URL tidak valid. Gunakan URL produk yang benar.');
      return;
    }
    
    // Validate maxPages
    if (maxPages < 1) {
      showStatus('error', 'Minimal 1 halaman!');
      return;
    }
    
    if (maxPages > 500) {
      showStatus('error', 'Maksimal 500 halaman!');
      return;
    }
    
    // Disable button and show progress
    scrapeBtn.disabled = true;
    exportBtn.disabled = true;
    
    const estimatedSeconds = maxPages * 7;
    const estimatedMinutes = Math.floor(estimatedSeconds / 60);
    const remainingSeconds = estimatedSeconds % 60;
    const timeString = estimatedMinutes > 0 
      ? `~${estimatedMinutes} menit ${remainingSeconds} detik`
      : `~${estimatedSeconds} detik`;
    
    showStatus('info', `Membuka halaman produk... (Estimasi: ${timeString})`);
    progressBar.style.display = 'block';
    updateProgress(10);
    
    try {
      // Check if we're already on the page or need to navigate
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (tab.url !== url) {
        // Navigate to the URL
        await chrome.tabs.update(tab.id, { url: url });
        
        // Wait for page to load
        await new Promise((resolve) => {
          chrome.tabs.onUpdated.addListener(function listener(tabId, info) {
            if (tabId === tab.id && info.status === 'complete') {
              chrome.tabs.onUpdated.removeListener(listener);
              resolve();
            }
          });
        });
        
        // Wait a bit more for content to render
        await sleep(3000);
      }
      
      updateProgress(30);
      showStatus('info', `Memulai scraping ${maxPages} halaman komentar...`);
      
      // Inject content script if needed and scrape
      const [currentTab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      chrome.tabs.sendMessage(
        currentTab.id,
        { action: 'scrapeComments', maxPages: maxPages },
        (response) => {
          if (chrome.runtime.lastError) {
            console.error('Error:', chrome.runtime.lastError);
            showStatus('error', 'Gagal mengirim pesan ke halaman. Coba refresh halaman dan coba lagi.');
            scrapeBtn.disabled = false;
            progressBar.style.display = 'none';
            return;
          }
          
          updateProgress(90);
          
          if (response && response.success) {
            scrapedData = response.comments;
            updateProgress(100);
            
            // Handle chunked results
            if (response.chunks && response.chunks > 0) {
              showStatus('success', 
                `Berhasil! ${response.count} komentar dari ${response.pagesLoaded} halaman.\n` +
                `💾 ${response.chunks} file CSV sudah tersimpan di folder Downloads.\n` +
                response.message
              );
            } else {
              showStatus('success', `Berhasil! Ditemukan ${response.count} komentar dari ${response.pagesLoaded} halaman.`);
            }
            
            // Only enable export if we have comments in memory
            // (chunks are already downloaded as CSV)
            if (scrapedData && scrapedData.length > 0) {
              exportBtn.disabled = false;
              
              // Save to storage
              chrome.storage.local.set({ comments: scrapedData }, () => {
                console.log('Comments saved to storage');
              });
            } else {
              exportBtn.disabled = true; // Already downloaded in chunks
            }
          } else {
            showStatus('error', `Gagal scraping: ${response?.error || 'Unknown error'}`);
            scrapeBtn.disabled = false;
          }
          
          setTimeout(() => {
            progressBar.style.display = 'none';
            scrapeBtn.disabled = false;
          }, 2000);
        }
      );
      
    } catch (error) {
      console.error('Error:', error);
      showStatus('error', `Error: ${error.message}`);
      scrapeBtn.disabled = false;
      progressBar.style.display = 'none';
    }
  });
  
  // Export button click handler
  exportBtn.addEventListener('click', () => {
    if (scrapedData.length === 0) {
      showStatus('error', 'Tidak ada data untuk diekspor!');
      return;
    }
    
    showStatus('info', 'Mengekspor ke CSV...');
    exportToCSV(scrapedData);
  });
  
  // Load saved data if exists
  chrome.storage.local.get(['comments'], (result) => {
    if (result.comments && result.comments.length > 0) {
      scrapedData = result.comments;
      exportBtn.disabled = false;
      showStatus('info', `Data tersimpan: ${result.comments.length} komentar. Klik "Export to CSV" untuk mengunduh.`);
    }
  });
});

// Helper functions
function showStatus(type, message) {
  const statusDiv = document.getElementById('status');
  statusDiv.className = `status ${type}`;
  statusDiv.textContent = message;
  statusDiv.style.display = 'block';
}

function updateProgress(percent) {
  const progressFill = document.getElementById('progressFill');
  progressFill.style.width = `${percent}%`;
  progressFill.textContent = `${percent}%`;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function exportToCSV(data) {
  try {
    // Create CSV content
    const headers = ['Username', 'Rating', 'Date', 'Comment'];
    const csvRows = [headers.join(',')];
    
    data.forEach(row => {
      const values = [
        escapeCSV(row.username),
        row.rating,
        escapeCSV(row.date),
        escapeCSV(row.comment)
      ];
      csvRows.push(values.join(','));
    });
    
    const csvContent = csvRows.join('\n');
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    // Generate filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
    const filename = `shopee-comments-${timestamp}.csv`;
    
    // Download file
    chrome.downloads.download({
      url: url,
      filename: filename,
      saveAs: true
    }, (downloadId) => {
      if (chrome.runtime.lastError) {
        showStatus('error', `Gagal mengunduh: ${chrome.runtime.lastError.message}`);
      } else {
        showStatus('success', `File berhasil diunduh: ${filename}`);
      }
    });
    
  } catch (error) {
    console.error('Export error:', error);
    showStatus('error', `Gagal mengekspor: ${error.message}`);
  }
}

function escapeCSV(str) {
  if (str === null || str === undefined) return '';
  str = String(str);
  // Escape quotes and wrap in quotes if contains comma, quote, or newline
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}
