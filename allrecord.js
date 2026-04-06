document.addEventListener('DOMContentLoaded', function () {
    const savedInvoices = JSON.parse(localStorage.getItem('savedInvoices') || '[]');

    displayInvoiceList(savedInvoices);
    updateHistorySummary(savedInvoices);

    const searchInput = document.getElementById('searchInvoiceInput');
    const dateFromInput = document.getElementById('filterDateFrom');
    const dateToInput = document.getElementById('filterDateTo');
    const clearBtn = document.getElementById('clearFiltersBtn');

    if (searchInput) {
        searchInput.addEventListener('input', applyFilters);
    }
    if (dateFromInput) {
        dateFromInput.addEventListener('change', applyFilters);
    }
    if (dateToInput) {
        dateToInput.addEventListener('change', applyFilters);
    }
    if (clearBtn) {
        clearBtn.addEventListener('click', function () {
            searchInput.value = '';
            dateFromInput.value = '';
            dateToInput.value = '';
            applyFilters();
        });
    }

    function applyFilters() {
        const all = JSON.parse(localStorage.getItem('savedInvoices') || '[]');
        const searchTerm = (searchInput.value || '').toLowerCase();
        const dateFrom = dateFromInput.value;
        const dateTo = dateToInput.value;

        let filtered = all;

        if (searchTerm) {
            filtered = filtered.filter(invoice => {
                return (
                    (invoice.invoiceNumber || '').toLowerCase().includes(searchTerm) ||
                    (invoice.customerName || '').toLowerCase().includes(searchTerm) ||
                    (invoice.customerPhone || '').includes(searchTerm)
                );
            });
        }

        if (dateFrom) {
            filtered = filtered.filter(invoice => {
                const d = convertDDMMYYYYToYYYYMMDD(invoice.invoiceDate);
                return !d || d >= dateFrom;
            });
        }

        if (dateTo) {
            filtered = filtered.filter(invoice => {
                const d = convertDDMMYYYYToYYYYMMDD(invoice.invoiceDate);
                return !d || d <= dateTo;
            });
        }

        displayInvoiceList(filtered);
        updateHistorySummary(filtered);
    }
});

function displayInvoiceList(invoices) {
    const tbody = document.getElementById('historyTableBody');
    const noInvoicesMessage = document.getElementById('noInvoicesMessage');

    if (!tbody) return;

    tbody.innerHTML = '';

    if (!invoices || invoices.length === 0) {
        if (noInvoicesMessage) {
            noInvoicesMessage.classList.remove('hidden');
        }
        return;
    }

    if (noInvoicesMessage) {
        noInvoicesMessage.classList.add('hidden');
    }

    invoices.forEach((invoice, index) => {
        const row = tbody.insertRow();

        const totals = calculateInvoiceTotals(invoice);

        row.insertCell(0).textContent = index + 1;
        row.insertCell(1).textContent = invoice.invoiceNumber || '';
        row.insertCell(2).textContent = formatDate(invoice.invoiceDate || '');
        row.insertCell(3).textContent = invoice.customerName || '';
        row.insertCell(4).textContent = invoice.customerPhone || 'N/A';
        row.insertCell(5).textContent = (invoice.products || []).length;
        row.insertCell(6).textContent = formatCurrency(totals.total);

        const actionCell = row.insertCell(7);
        const detailBtn = document.createElement('button');
        detailBtn.textContent = '詳細';
        detailBtn.className = 'btn btn-view';
        detailBtn.addEventListener('click', () => {
            // index.html に遷移して対象請求書を表示
            window.location.href = `index.html?invoiceId=${encodeURIComponent(invoice.id)}`;
        });
        actionCell.appendChild(detailBtn);
    });
}

function calculateInvoiceTotals(invoice) {
    const products = invoice.products || [];
    const subtotal = products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
    const discount = products.reduce((sum, p) => {
        const productSubtotal = p.quantity * p.price;
        return sum + (productSubtotal * (p.discount / 100));
    }, 0);
    const taxableAmount = subtotal - discount;
    const taxAmount = taxableAmount * ((invoice.taxRate || 0) / 100);
    const total = taxableAmount + taxAmount;
    return { subtotal, discount, taxAmount, total };
}

// 履歴集計の更新（index.html の script.js と同じロジック）
function updateHistorySummary(invoices) {
    const totalCount = invoices.length;

    let totalSubtotal = 0;
    let totalDiscount = 0;
    let totalTax = 0;
    let totalAmount = 0;

    invoices.forEach(invoice => {
        const totals = calculateInvoiceTotals(invoice);
        totalSubtotal += totals.subtotal;
        totalDiscount += totals.discount;
        totalTax += totals.taxAmount;
        totalAmount += totals.total;
    });

    const countEl = document.getElementById('totalInvoicesCount');
    const subtotalEl = document.getElementById('totalInvoicesSubtotal');
    const discountEl = document.getElementById('totalInvoicesDiscount');
    const taxEl = document.getElementById('totalInvoicesTax');
    const amountEl = document.getElementById('totalInvoicesAmount');

    if (countEl) countEl.textContent = totalCount;
    if (subtotalEl) subtotalEl.textContent = formatCurrency(totalSubtotal);
    if (discountEl) discountEl.textContent = formatCurrency(totalDiscount);
    if (taxEl) taxEl.textContent = formatCurrency(totalTax);
    if (amountEl) amountEl.textContent = formatCurrency(totalAmount);
}

// フォーマット系の関数は index.html の script.js と同様の実装
function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(amount || 0);
}

function formatDate(dateString) {
    if (!dateString) return '';

    if (dateString.includes('/') && dateString.split('/').length === 3) {
        const parts = dateString.split('/');
        if (parts[0].length === 2 && parts[1].length === 2 && parts[2].length === 4) {
            return dateString;
        }
    }

    if (dateString.includes('-')) {
        const date = new Date(dateString);
        if (!isNaN(date.getTime())) {
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = date.getFullYear();
            return `${day}/${month}/${year}`;
        }
    }

    return dateString;
}

function convertDDMMYYYYToYYYYMMDD(dateString) {
    if (!dateString) return '';

    if (dateString.includes('/')) {
        const parts = dateString.split('/');
        if (parts.length === 3) {
            const day = parts[0].padStart(2, '0');
            const month = parts[1].padStart(2, '0');
            const year = parts[2];
            return `${year}-${month}-${day}`;
        }
    }

    return dateString;
}

