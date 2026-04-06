// Khởi tạo dữ liệu
let products = [];
let invoiceCounter = 1;

// Hàm đóng preview
function closeInvoicePreview() {
    const preview = document.getElementById('invoicePreview');
    if (preview) {
        preview.classList.add('hidden');
        preview.style.display = 'none';
        preview.style.visibility = 'hidden';
        preview.style.opacity = '0';
    }
}

// Biến cho date picker
let currentDatePickerDate = new Date();
let selectedDate = null;

    // 日付初期化
document.addEventListener('DOMContentLoaded', function() {
    const today = formatDateToDDMMYYYY(new Date());
    document.getElementById('invoiceDate').value = today;
    selectedDate = new Date();
    currentDatePickerDate = new Date();
    
    // アイコンをクリックしたら date picker を開く
    document.getElementById('datePickerBtn').addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        toggleDatePicker();
    });
    
    // 外側クリックで date picker を閉じる
    document.addEventListener('click', function(e) {
        const datePicker = document.getElementById('datePicker');
        const datePickerBtn = document.getElementById('datePickerBtn');
        if (datePicker && !datePicker.contains(e.target) && e.target !== datePickerBtn && !datePickerBtn.contains(e.target)) {
            closeDatePicker();
        }
    });
    
    // 月のナビゲーション
    document.getElementById('prevMonthBtn').addEventListener('click', function() {
        currentDatePickerDate.setMonth(currentDatePickerDate.getMonth() - 1);
        renderDatePicker();
    });
    
    document.getElementById('nextMonthBtn').addEventListener('click', function() {
        currentDatePickerDate.setMonth(currentDatePickerDate.getMonth() + 1);
        renderDatePicker();
    });
    
    // 手入力を許可
    const invoiceDateInput = document.getElementById('invoiceDate');
    invoiceDateInput.addEventListener('click', function() {
        toggleDatePicker();
    });
    
    invoiceDateInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, ''); // 数字のみ保持
        if (value.length >= 2) {
            value = value.substring(0, 2) + '/' + value.substring(2);
        }
        if (value.length >= 5) {
            value = value.substring(0, 5) + '/' + value.substring(5, 9);
        }
        e.target.value = value;
        
        // 有効な日付なら selectedDate を更新
        if (isValidDate(value)) {
            const parts = value.split('/');
            selectedDate = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
            currentDatePickerDate = new Date(selectedDate);
            renderDatePicker();
        }
    });
    
    // フォーカスアウト時にバリデーション
    invoiceDateInput.addEventListener('blur', function(e) {
        const value = e.target.value;
        if (value && !isValidDate(value)) {
            alert('日付形式 (dd/mm/yyyy) で正しく入力してください。');
            e.target.focus();
        }
    });
    
    // date picker 初期化
    renderDatePicker();
    
    // 開発区分選択表示（×でクリアできるようにする）
    const kubunInput = document.getElementById('区分');
    const kubunSelectedBox = document.getElementById('区分Selected');
    const kubunSelectedValue = document.getElementById('区分SelectedValue');
    const kubunClearBtn = document.getElementById('区分ClearBtn');

    function updateKubunSelected() {
        if (!kubunInput || !kubunSelectedBox || !kubunSelectedValue) return;
        const value = kubunInput.value.trim();
        if (value) {
            kubunSelectedBox.style.display = 'flex';
            kubunSelectedValue.textContent = value;
        } else {
            kubunSelectedBox.style.display = 'none';
            kubunSelectedValue.textContent = '';
        }
    }

    if (kubunInput) {
        kubunInput.addEventListener('input', updateKubunSelected);
        kubunInput.addEventListener('change', updateKubunSelected);
        updateKubunSelected();
    }

    if (kubunClearBtn) {
        kubunClearBtn.addEventListener('click', function () {
            if (!kubunInput) return;
            kubunInput.value = '';
            updateKubunSelected();
            kubunInput.focus();
        });
    }

    // 自動カウンタ読み込み（未使用）
    const savedCounter = localStorage.getItem('区分');
    if (savedCounter) {
        区分 = parseInt(savedCounter);
    }
    document.getElementById('ファイル名');
    
    // 保存済み請求書の読み込み
    loadSavedInvoices();

    // URL パラメータから請求書を読み込む（allrecord.html から遷移してきた場合など）
    loadInvoiceFromURL();
    
    // 請求書履歴画面（別ページ allrecord.html）へ遷移
    const viewHistoryBtn = document.getElementById('viewHistoryBtn');
    if (viewHistoryBtn) {
        viewHistoryBtn.addEventListener('click', function() {
            window.location.href = 'allrecord.html';
        });
    }

    // 請求書履歴画面を閉じる
    document.getElementById('closeHistoryBtn').addEventListener('click', function() {
        closeInvoiceHistory();
    });

    // 請求書の検索・フィルタ
    document.getElementById('searchInvoiceInput').addEventListener('input', function() {
        filterInvoices();
    });

    document.getElementById('filterDateFrom').addEventListener('change', function() {
        filterInvoices();
    });

    document.getElementById('filterDateTo').addEventListener('change', function() {
        filterInvoices();
    });

    document.getElementById('clearFiltersBtn').addEventListener('click', function() {
        document.getElementById('searchInvoiceInput').value = '';
        document.getElementById('filterDateFrom').value = '';
        document.getElementById('filterDateTo').value = '';
        filterInvoices();
    });
    
    // プレビューを閉じるボタン
    const closeBtn = document.getElementById('closePreviewBtn');
    if (closeBtn) {
        closeBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            closeInvoicePreview();
        });
    }
    
    // オーバーレイクリックでプレビューを閉じる
    const preview = document.getElementById('invoicePreview');
    if (preview) {
        preview.addEventListener('click', function(e) {
            if (e.target === this || e.target.classList.contains('invoice-preview')) {
                closeInvoicePreview();
            }
        });
    }
    
    // ESC キーでプレビューを閉じる
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' || e.keyCode === 27) {
            const preview = document.getElementById('invoicePreview');
            if (preview && !preview.classList.contains('hidden')) {
                closeInvoicePreview();
            }
        }
    });

    // 商品をリストに追加
    document.getElementById('addProductBtn').addEventListener('click', function() {
    const productName = document.getElementById('productName').value.trim();
    const quantity = parseInt(document.getElementById('productQuantity').value) || 1;
    const price = parseFloat(document.getElementById('productPrice').value) || 0;
    const discount = parseFloat(document.getElementById('productDiscount').value) || 0;

    if (!productName) {
        alert('商品名を入力してください。');
        return;
    }

    if (price <= 0) {
        alert('有効な単価を入力してください。');
        return;
    }

    // 最初の商品追加時にカウンタをインクリメント（必要に応じて利用）
    if (products.length === 0) {
        invoiceCounter++;
        document.getElementById('invoiceNumber').value = `VT-0000000${String(invoiceCounter).padStart(3, '0')}`;
        localStorage.setItem('invoiceCounter', invoiceCounter);
    }

    const product = {
        id: Date.now(),
        name: productName,
        quantity: quantity,
        price: price,
        discount: discount,
        total: calculateProductTotal(quantity, price, discount)
    };

        products.push(product);
        updateProductsTable();
        updateSummary();
        clearProductInput();
    });

    // 税率変更時にサマリ更新
    document.getElementById('taxRate').addEventListener('input', updateSummary);

    // 請求書作成
    document.getElementById('createInvoiceBtn').addEventListener('click', function() {
        if (products.length === 0) {
            alert('少なくとも1件の商品を追加してください。');
            return;
        }

        const customerName = document.getElementById('customerName').value.trim();
        if (!customerName) {
            alert('顧客名を入力してください。');
            return;
        }

        showInvoicePreview();
    });
     
    // JANDI 送信用
    function sendJandiBtn() {
        const btn = document.getElementById('sendJandiBtn');
        let message = "";
        const 区分 = document.getElementById('区分').value.trim();
        const ファイル名 = document.getElementById('ファイル名').value.trim();
        const invoiceDate = document.getElementById('invoiceDate').value.trim();
        message += `依頼区分: ${区分}\n`;
        message += `ファイル名: ${ファイル名}\n`;
        message += `納品希望日: ${invoiceDate}\n`;
    
        const webhookURL = 'https://wh.jandi.com/connect-api/webhook/13481330/1286fda61ebe4cb0174ab20b159357d6';
    
        // ボタンを一時的に無効化
        btn.disabled = true;
        const originalText = btn.textContent;
        btn.textContent = 'Sending...';
    
        fetch(webhookURL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                body: "FM",
                connectColor: '#36a64f', // Màu hiển thị trong Jandi
                connectInfo : [
                    {
                        title : "開発依頼内容:\n",//1st attachment area title
                        description : message,//1st attachment description"
                    },
                ]
            })
        })
        .then(res => {
            if (res.ok) {
                alert('JANDI へ送信しました。');
            } else {
                alert('送信に失敗しました。もう一度お試しください。');
            }
        })
        .catch(err => {
            console.error('JANDI 送信エラー:', err);
            alert('送信に失敗しました。エラーが発生しました。');
        })
        .finally(() => {
            btn.disabled = false;
            btn.textContent = originalText;
        });
    }
    
    // JANDI ボタンイベント
    document.getElementById('sendJandiBtn').addEventListener('click', sendJandiBtn);
    
    // メール送信ボタン
    document.getElementById('sendEmailBtn').addEventListener('click', function() {
        if (products.length === 0) {
            alert('少なくとも1件の商品を追加してください。');
            return;
        }

        const customerName = document.getElementById('customerName').value.trim();
        if (!customerName) {
            alert('顧客名を入力してください。');
            return;
        }

        openEmailModal();
    });

    // メールモーダルを開閉
    document.getElementById('closeEmailModalBtn').addEventListener('click', closeEmailModal);
    document.getElementById('cancelEmailBtn').addEventListener('click', closeEmailModal);
    
    // メール送信確定
    document.getElementById('sendEmailConfirmBtn').addEventListener('click', sendInvoiceEmail);

    // 請求書印刷
    document.getElementById('printInvoiceBtn').addEventListener('click', function() {
        if (products.length === 0) {
            alert('少なくとも1件の商品を追加してください。');
            return;
        }

        const customerName = document.getElementById('customerName').value.trim();
        if (!customerName) {
            alert('顧客名を入力してください。');
            return;
        }

        showInvoicePreview();
        setTimeout(() => {
            window.print();
        }, 500);
    });

    // フォームクリア
    document.getElementById('clearFormBtn').addEventListener('click', function() {
        if (confirm('全ての情報をクリアしますか？')) {
            products = [];
            document.getElementById('customerName').value = '';
            document.getElementById('customerPhone').value = '';
            document.getElementById('customerEmail').value = '';
            document.getElementById('customerAddress').value = '';
            document.getElementById('productName').value = '';
            document.getElementById('productQuantity').value = 1;
            document.getElementById('productPrice').value = '';
            document.getElementById('productDiscount').value = 0;
            document.getElementById('taxRate').value = 10;
            
            invoiceCounter++;
            document.getElementById('invoiceNumber').value = `HD-${String(invoiceCounter).padStart(3, '0')}`;
            localStorage.setItem('invoiceCounter', invoiceCounter);
            
            updateProductsTable();
            updateSummary();
        }
    });

    // 請求書を保存
    document.getElementById('saveInvoiceBtn').addEventListener('click', function() {
        if (products.length === 0) {
            alert('少なくとも1件の商品を追加してください。');
            return;
        }

        const customerName = document.getElementById('customerName').value.trim();
        if (!customerName) {
            alert('顧客名を入力してください。');
            return;
        }

        const invoiceDateInput = document.getElementById('invoiceDate').value;
        if (!isValidDate(invoiceDateInput)) {
            alert('日付形式 (dd/mm/yyyy) で正しく入力してください。');
            return;
        }
        
        const invoice = {
            id: Date.now(),
            invoiceNumber: document.getElementById('invoiceNumber').value,
            invoiceDate: invoiceDateInput, // Lưu dưới dạng dd/mm/yyyy
            customerName: customerName,
            customerPhone: document.getElementById('customerPhone').value,
            customerAddress: document.getElementById('customerAddress').value,
            customerEmail: document.getElementById('customerEmail').value.trim(),
            products: products,
            taxRate: parseFloat(document.getElementById('taxRate').value) || 0,
            createdAt: new Date().toISOString()
        };

        const savedInvoices = JSON.parse(localStorage.getItem('savedInvoices') || '[]');
        savedInvoices.push(invoice);
        localStorage.setItem('savedInvoices', JSON.stringify(savedInvoices));

        invoiceCounter++;
        document.getElementById('invoiceNumber').value = `HD-${String(invoiceCounter).padStart(3, '0')}`;
        localStorage.setItem('invoiceCounter', invoiceCounter);

        alert('請求書を保存しました。');
        loadSavedInvoices();
    });

    // Enter キーで商品追加
    document.getElementById('productName').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            document.getElementById('addProductBtn').click();
        }
    });

    document.getElementById('productPrice').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            document.getElementById('addProductBtn').click();
        }
    });
});

// 商品削除
function removeProduct(id) {
    products = products.filter(p => p.id !== id);
    updateProductsTable();
    updateSummary();
}

// 商品テーブル更新
function updateProductsTable() {
    const tbody = document.getElementById('productsTableBody');
    tbody.innerHTML = '';

    if (products.length === 0) {
        const row = tbody.insertRow();
        const cell = row.insertCell();
        cell.colSpan = 7;
        cell.textContent = '商品がまだ追加されていません。';
        cell.style.textAlign = 'center';
        cell.style.color = '#999';
        return;
    }

    products.forEach((product, index) => {
        const row = tbody.insertRow();
        row.insertCell(0).textContent = index + 1;
        row.insertCell(1).textContent = product.name;
        row.insertCell(2).textContent = product.quantity;
        row.insertCell(3).textContent = formatCurrency(product.price);
        row.insertCell(4).textContent = product.discount + '%';
        row.insertCell(5).textContent = formatCurrency(product.total);
        
        const actionCell = row.insertCell(6);
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Xóa';
        deleteBtn.className = 'btn btn-danger';
        deleteBtn.onclick = () => removeProduct(product.id);
        actionCell.appendChild(deleteBtn);
    });
}

// 1 商品の金額計算
function calculateProductTotal(quantity, price, discount) {
    const subtotal = quantity * price;
    const discountAmount = subtotal * (discount / 100);
    return subtotal - discountAmount;
}

// 合計の更新
function updateSummary() {
    const subtotal = products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
    const totalDiscount = products.reduce((sum, p) => {
        const productSubtotal = p.quantity * p.price;
        return sum + (productSubtotal * (p.discount / 100));
    }, 0);
    
    const taxRate = parseFloat(document.getElementById('taxRate').value) || 0;
    const taxableAmount = subtotal - totalDiscount;
    const taxAmount = taxableAmount * (taxRate / 100);
    const total = taxableAmount + taxAmount;

    document.getElementById('subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('totalDiscount').textContent = formatCurrency(totalDiscount);
    document.getElementById('taxAmount').textContent = formatCurrency(taxAmount);
    document.getElementById('totalAmount').textContent = formatCurrency(total);
}

// 商品入力クリア
function clearProductInput() {
    document.getElementById('productName').value = '';
    document.getElementById('productQuantity').value = 1;
    document.getElementById('productPrice').value = '';
    document.getElementById('productDiscount').value = 0;
}

// 通貨フォーマット（VND）
function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(amount);
}

// 請求書プレビュー表示
function showInvoicePreview() {
    const invoiceNumber = document.getElementById('invoiceNumber').value;
    const invoiceDateInput = document.getElementById('invoiceDate').value;
    const invoiceDate = isValidDate(invoiceDateInput) ? invoiceDateInput : formatDate(invoiceDateInput);
    const customerName = document.getElementById('customerName').value;
    const customerPhone = document.getElementById('customerPhone').value;
    const customerAddress = document.getElementById('customerAddress').value;

    const subtotal = products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
    const totalDiscount = products.reduce((sum, p) => {
        const productSubtotal = p.quantity * p.price;
        return sum + (productSubtotal * (p.discount / 100));
    }, 0);
    
    const taxRate = parseFloat(document.getElementById('taxRate').value) || 0;
    const taxableAmount = subtotal - totalDiscount;
    const taxAmount = taxableAmount * (taxRate / 100);
    const total = taxableAmount + taxAmount;

    // プレビュー情報の更新
    const customerEmail = document.getElementById('customerEmail').value;
    document.getElementById('previewInvoiceNumber').textContent = invoiceNumber;
    document.getElementById('previewInvoiceDate').textContent = invoiceDate;
    document.getElementById('previewCustomerName').textContent = customerName;
    document.getElementById('previewCustomerPhone').textContent = customerPhone || 'N/A';
    document.getElementById('previewCustomerEmail').textContent = customerEmail || 'N/A';
    document.getElementById('previewCustomerAddress').textContent = customerAddress || 'N/A';

    // プレビュー用商品テーブル
    const tbody = document.getElementById('previewProductsTableBody');
    tbody.innerHTML = '';
    products.forEach((product, index) => {
        const row = tbody.insertRow();
        row.insertCell(0).textContent = index + 1;
        row.insertCell(1).textContent = product.name;
        row.insertCell(2).textContent = product.quantity;
        row.insertCell(3).textContent = formatCurrency(product.price);
        row.insertCell(4).textContent = product.discount + '%';
        row.insertCell(5).textContent = formatCurrency(product.total);
    });

    // プレビュー用サマリ
    document.getElementById('previewSubtotal').textContent = formatCurrency(subtotal);
    document.getElementById('previewTotalDiscount').textContent = formatCurrency(totalDiscount);
    document.getElementById('previewTaxAmount').textContent = formatCurrency(taxAmount) + ` (${taxRate}%)`;
    document.getElementById('previewTotalAmount').textContent = formatCurrency(total);

    // プレビュー表示
    const preview = document.getElementById('invoicePreview');
    if (preview) {
        preview.classList.remove('hidden');
        preview.style.display = 'flex';
        preview.style.visibility = 'visible';
        preview.style.opacity = '1';
    }
}

// 保存済み請求書の件数をコンソールに表示（デバッグ用）
function loadSavedInvoices() {
    const savedInvoices = JSON.parse(localStorage.getItem('savedInvoices') || '[]');
    console.log('Đã lưu ' + savedInvoices.length + ' hóa đơn');
}

// 請求書履歴画面を表示
function showInvoiceHistory() {
    const history = document.getElementById('invoiceHistory');
    if (history) {
        history.classList.remove('hidden');
        history.style.display = 'flex';
        history.style.visibility = 'visible';
        history.style.opacity = '1';
        displayInvoiceHistory();
    }
}

// 請求書履歴画面を閉じる
function closeInvoiceHistory() {
    const history = document.getElementById('invoiceHistory');
    if (history) {
        history.classList.add('hidden');
        history.style.display = 'none';
        history.style.visibility = 'hidden';
        history.style.opacity = '0';
    }
}

// 請求書一覧表示
function displayInvoiceHistory(filteredInvoices = null) {
    const savedInvoices = JSON.parse(localStorage.getItem('savedInvoices') || '[]');
    const invoices = filteredInvoices !== null ? filteredInvoices : savedInvoices;
    const tbody = document.getElementById('historyTableBody');
    const noInvoicesMessage = document.getElementById('noInvoicesMessage');
    
    tbody.innerHTML = '';
    
    if (invoices.length === 0) {
        noInvoicesMessage.classList.remove('hidden');
        updateHistorySummary([]);
        return;
    }
    
    noInvoicesMessage.classList.add('hidden');
    
    invoices.forEach((invoice, index) => {
        const row = tbody.insertRow();
        
        // 請求書ごとの金額計算
        const subtotal = invoice.products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
        const totalDiscount = invoice.products.reduce((sum, p) => {
            const productSubtotal = p.quantity * p.price;
            return sum + (productSubtotal * (p.discount / 100));
        }, 0);
        const taxableAmount = subtotal - totalDiscount;
        const taxAmount = taxableAmount * ((invoice.taxRate || 0) / 100);
        const total = taxableAmount + taxAmount;
        
        row.insertCell(0).textContent = index + 1;
        row.insertCell(1).textContent = invoice.invoiceNumber;
        row.insertCell(2).textContent = formatDate(invoice.invoiceDate);
        row.insertCell(3).textContent = invoice.customerName;
        row.insertCell(4).textContent = invoice.customerPhone || 'N/A';
        row.insertCell(5).textContent = invoice.products.length;
        row.insertCell(6).textContent = formatCurrency(total);
        
        const actionCell = row.insertCell(7);
        const viewBtn = document.createElement('button');
        viewBtn.textContent = '表示';
        viewBtn.className = 'btn btn-view';
        viewBtn.onclick = () => viewInvoiceDetail(invoice);
        actionCell.appendChild(viewBtn);
        
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = '削除';
        deleteBtn.className = 'btn btn-delete-history';
        deleteBtn.onclick = () => deleteInvoice(invoice.id);
        actionCell.appendChild(deleteBtn);
    });
    
    updateHistorySummary(invoices);
}

// URL パラメータから請求書を読み込み、フォームとプレビューに表示
function loadInvoiceFromURL() {
    const params = new URLSearchParams(window.location.search);
    const invoiceId = params.get('invoiceId');
    if (!invoiceId) return;

    const savedInvoices = JSON.parse(localStorage.getItem('savedInvoices') || '[]');
    const target = savedInvoices.find(inv => String(inv.id) === String(invoiceId));
    if (!target) return;

    // 既存の詳細表示ロジックを再利用
    viewInvoiceDetail(target);
}

// 履歴集計の更新
function updateHistorySummary(invoices) {
    const totalCount = invoices.length;
    
    let totalSubtotal = 0;
    let totalDiscount = 0;
    let totalTax = 0;
    let totalAmount = 0;
    
    invoices.forEach(invoice => {
        const subtotal = invoice.products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
        const discount = invoice.products.reduce((sum, p) => {
            const productSubtotal = p.quantity * p.price;
            return sum + (productSubtotal * (p.discount / 100));
        }, 0);
        const taxableAmount = subtotal - discount;
        const taxAmount = taxableAmount * ((invoice.taxRate || 0) / 100);
        const total = taxableAmount + taxAmount;
        
        totalSubtotal += subtotal;
        totalDiscount += discount;
        totalTax += taxAmount;
        totalAmount += total;
    });
    
    document.getElementById('totalInvoicesCount').textContent = totalCount;
    document.getElementById('totalInvoicesSubtotal').textContent = formatCurrency(totalSubtotal);
    document.getElementById('totalInvoicesDiscount').textContent = formatCurrency(totalDiscount);
    document.getElementById('totalInvoicesTax').textContent = formatCurrency(totalTax);
    document.getElementById('totalInvoicesAmount').textContent = formatCurrency(totalAmount);
}

// 請求書のフィルタリング
function filterInvoices() {
    const savedInvoices = JSON.parse(localStorage.getItem('savedInvoices') || '[]');
    const searchTerm = document.getElementById('searchInvoiceInput').value.toLowerCase();
    const dateFrom = document.getElementById('filterDateFrom').value;
    const dateTo = document.getElementById('filterDateTo').value;
    
    let filtered = savedInvoices;
    
    // キーワード検索
    if (searchTerm) {
        filtered = filtered.filter(invoice => {
            return invoice.invoiceNumber.toLowerCase().includes(searchTerm) ||
                   invoice.customerName.toLowerCase().includes(searchTerm) ||
                   (invoice.customerPhone && invoice.customerPhone.includes(searchTerm));
        });
    }
    
    // 日付によるフィルタ（dd/mm/yyyy → yyyy-mm-dd に変換して比較）
    if (dateFrom) {
        filtered = filtered.filter(invoice => {
            const invoiceDateYYYYMMDD = convertDDMMYYYYToYYYYMMDD(invoice.invoiceDate);
            return invoiceDateYYYYMMDD >= dateFrom;
        });
    }
    
    if (dateTo) {
        filtered = filtered.filter(invoice => {
            const invoiceDateYYYYMMDD = convertDDMMYYYYToYYYYMMDD(invoice.invoiceDate);
            return invoiceDateYYYYMMDD <= dateTo;
        });
    }
    
    displayInvoiceHistory(filtered);
}

// 請求書詳細表示
function viewInvoiceDetail(invoice) {
    // 履歴を閉じる
    closeInvoiceHistory();
    
    // フォームへ反映
    document.getElementById('invoiceNumber').value = invoice.invoiceNumber;
    document.getElementById('invoiceDate').value = invoice.invoiceDate;
    document.getElementById('customerName').value = invoice.customerName;
    document.getElementById('customerPhone').value = invoice.customerPhone || '';
    document.getElementById('customerEmail').value = invoice.customerEmail || '';
    document.getElementById('customerAddress').value = invoice.customerAddress || '';
    document.getElementById('taxRate').value = invoice.taxRate || 10;
    
    // 商品リスト復元
    products = invoice.products.map(p => ({
        ...p,
        total: calculateProductTotal(p.quantity, p.price, p.discount)
    }));
    
    updateProductsTable();
    updateSummary();
    
    // プレビュー表示
    showInvoicePreview();
}

// 請求書削除
function deleteInvoice(invoiceId) {
    if (confirm('この請求書を削除してもよろしいですか？')) {
        const savedInvoices = JSON.parse(localStorage.getItem('savedInvoices') || '[]');
        const filtered = savedInvoices.filter(inv => inv.id !== invoiceId);
        localStorage.setItem('savedInvoices', JSON.stringify(filtered));
        displayInvoiceHistory();
        alert('請求書を削除しました。');
    }
}

// 日付文字列を dd/mm/yyyy 形式に整形
function formatDate(dateString) {
    if (!dateString) return '';
    
    // 既に dd/mm/yyyy 形式ならそのまま返す
    if (dateString.includes('/') && dateString.split('/').length === 3) {
        const parts = dateString.split('/');
        if (parts[0].length === 2 && parts[1].length === 2 && parts[2].length === 4) {
            return dateString;
        }
    }
    
    // yyyy-mm-dd 形式なら dd/mm/yyyy に変換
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

// Date オブジェクトを dd/mm/yyyy 形式に変換
function formatDateToDDMMYYYY(date) {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}

// dd/mm/yyyy を yyyy-mm-dd に変換（保存・比較用）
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

// dd/mm/yyyy 形式の日付バリデーション
function isValidDate(dateString) {
    if (!dateString) return false;
    
    const parts = dateString.split('/');
    if (parts.length !== 3) return false;
    
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);
    
    if (isNaN(day) || isNaN(month) || isNaN(year)) return false;
    if (month < 1 || month > 12) return false;
    if (day < 1 || day > 31) return false;
    
    const date = new Date(year, month - 1, day);
    return date.getDate() === day && date.getMonth() === month - 1 && date.getFullYear() === year;
}

// Date Picker 関連
function toggleDatePicker() {
    const datePicker = document.getElementById('datePicker');
    if (datePicker.classList.contains('hidden')) {
        openDatePicker();
    } else {
        closeDatePicker();
    }
}

function openDatePicker() {
    const datePicker = document.getElementById('datePicker');
    const invoiceDateInput = document.getElementById('invoiceDate');
    
    // 入力済みの日付があれば、その月を表示
    if (invoiceDateInput.value && isValidDate(invoiceDateInput.value)) {
        const parts = invoiceDateInput.value.split('/');
        currentDatePickerDate = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
    }
    
    datePicker.classList.remove('hidden');
    renderDatePicker();
}

function closeDatePicker() {
    const datePicker = document.getElementById('datePicker');
    datePicker.classList.add('hidden');
}

function renderDatePicker() {
    const year = currentDatePickerDate.getFullYear();
    const month = currentDatePickerDate.getMonth();
    
    // ヘッダー更新
    const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月',
                       '7月', '8月', '9月', '10月', '11月', '12月'];
    document.getElementById('currentMonthYear').textContent = `${monthNames[month]} ${year}`;
    
    // 月初・月末の日付取得
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay(); // 0 = 日曜日
    
    // 前月の最終日
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    
    // 日付セル描画
    const daysContainer = document.getElementById('datePickerDays');
    daysContainer.innerHTML = '';
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // 前月の日付
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
        const day = prevMonthLastDay - i;
        const date = new Date(year, month - 1, day);
        const dayElement = createDayElement(date, true, today);
        daysContainer.appendChild(dayElement);
    }
    
    // 当月の日付
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dayElement = createDayElement(date, false, today);
        daysContainer.appendChild(dayElement);
    }
    
    // 翌月の日付（6 行 × 7 列 = 42 セルに合わせる）
    const totalCells = daysContainer.children.length;
    const remainingCells = 42 - totalCells;
    for (let day = 1; day <= remainingCells; day++) {
        const date = new Date(year, month + 1, day);
        const dayElement = createDayElement(date, true, today);
        daysContainer.appendChild(dayElement);
    }
}

function createDayElement(date, isOtherMonth, today) {
    const dayElement = document.createElement('div');
    dayElement.className = 'date-picker-day';
    dayElement.textContent = date.getDate();
    
    if (isOtherMonth) {
        dayElement.classList.add('other-month');
    }
    
    // 今日判定
    const dateOnly = new Date(date);
    dateOnly.setHours(0, 0, 0, 0);
    if (dateOnly.getTime() === today.getTime()) {
        dayElement.classList.add('today');
    }
    
    // 選択中日付判定
    if (selectedDate) {
        const selectedDateOnly = new Date(selectedDate);
        selectedDateOnly.setHours(0, 0, 0, 0);
        if (dateOnly.getTime() === selectedDateOnly.getTime()) {
            dayElement.classList.add('selected');
        }
    }
    
    // クリックイベント
    dayElement.addEventListener('click', function() {
        selectDate(date);
    });
    
    return dayElement;
}

function selectDate(date) {
    selectedDate = new Date(date);
    const formattedDate = formatDateToDDMMYYYY(date);
    document.getElementById('invoiceDate').value = formattedDate;
    closeDatePicker();
    
    // 入力イベントを発火してバリデーション
    const event = new Event('input', { bubbles: true });
    document.getElementById('invoiceDate').dispatchEvent(event);
}

// Email 設定
const EMAIL_CONFIG = {
    defaultTo: 'nga_le@vision-net.co.jp',
    defaultFrom: 'v_hoang@vision-net.co.jp',
    // App Password hoặc key (nếu cần)
    // password: 'smyq ngmc oggv ktnb'
};

// Email 関連関数
function openEmailModal() {
    const modal = document.getElementById('emailModal');
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
    
    // 顧客メールアドレスがあれば自動入力
    const customerEmail = document.getElementById('customerEmail').value.trim();
    const recipientEmail = document.getElementById('recipientEmail');
    
    if (customerEmail) {
        recipientEmail.value = customerEmail;
    } else if (!recipientEmail.value) {
        // 顧客メールがなければデフォルトを使用
        recipientEmail.value = EMAIL_CONFIG.defaultTo;
    }
    
    recipientEmail.focus();
}

function closeEmailModal() {
    const modal = document.getElementById('emailModal');
    modal.classList.add('hidden');
    modal.style.display = 'none';
    
    // フォームリセット
    document.getElementById('recipientEmail').value = '';
    document.getElementById('emailSubject').value = '請求書のご案内';
    document.getElementById('emailMessage').value = '';
}

function generateInvoiceHTML() {
    const invoiceNumber = document.getElementById('invoiceNumber').value;
    const invoiceDate = document.getElementById('invoiceDate').value;
    const customerName = document.getElementById('customerName').value;
    const customerPhone = document.getElementById('customerPhone').value || 'N/A';
    const customerAddress = document.getElementById('customerAddress').value || 'N/A';

    const subtotal = products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
    const totalDiscount = products.reduce((sum, p) => {
        const productSubtotal = p.quantity * p.price;
        return sum + (productSubtotal * (p.discount / 100));
    }, 0);
    
    const taxRate = parseFloat(document.getElementById('taxRate').value) || 0;
    const taxableAmount = subtotal - totalDiscount;
    const taxAmount = taxableAmount * (taxRate / 100);
    const total = taxableAmount + taxAmount;

    let productsHTML = '';
    products.forEach((product, index) => {
        productsHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${product.name}</td>
                <td>${product.quantity}</td>
                <td>${formatCurrency(product.price)}</td>
                <td>${product.discount}%</td>
                <td>${formatCurrency(product.total)}</td>
            </tr>
        `;
    });

    return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .invoice-container { max-width: 800px; margin: 0 auto; padding: 20px; }
                .invoice-header { text-align: center; border-bottom: 3px solid #667eea; padding-bottom: 20px; margin-bottom: 30px; }
                .invoice-header h1 { color: #667eea; margin: 0; }
                .invoice-info { margin-bottom: 30px; }
                .invoice-info p { margin: 5px 0; }
                table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
                th { background-color: #667eea; color: white; }
                .summary { margin-top: 30px; text-align: right; }
                .summary-item { margin: 10px 0; }
                .total { font-size: 1.3em; font-weight: bold; color: #667eea; border-top: 2px solid #667eea; padding-top: 10px; }
            </style>
        </head>
        <body>
            <div class="invoice-container">
                <div class="invoice-header">
                    <h1>HÓA ĐƠN BÁN HÀNG</h1>
                    <p><strong>Số Hóa Đơn:</strong> ${invoiceNumber}</p>
                    <p><strong>Ngày Lập:</strong> ${invoiceDate}</p>
                </div>
                
                <div class="invoice-info">
                    <h3>Thông Tin Khách Hàng</h3>
                    <p><strong>Tên:</strong> ${customerName}</p>
                    <p><strong>Điện Thoại:</strong> ${customerPhone}</p>
                    <p><strong>Email:</strong> ${customerEmail}</p>
                    <p><strong>Địa Chỉ:</strong> ${customerAddress}</p>
                </div>
                
                <table>
                    <thead>
                        <tr>
                            <th>STT</th>
                            <th>Tên Sản Phẩm</th>
                            <th>Số Lượng</th>
                            <th>Đơn Giá</th>
                            <th>Giảm Giá</th>
                            <th>Thành Tiền</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${productsHTML}
                    </tbody>
                </table>
                
                <div class="summary">
                    <div class="summary-item">
                        <span>Tổng Tiền Hàng: ${formatCurrency(subtotal)}</span>
                    </div>
                    <div class="summary-item">
                        <span>Giảm Giá Tổng: ${formatCurrency(totalDiscount)}</span>
                    </div>
                    <div class="summary-item">
                        <span>Thuế VAT (${taxRate}%): ${formatCurrency(taxAmount)}</span>
                    </div>
                    <div class="summary-item total">
                        <span>Tổng Cộng: ${formatCurrency(total)}</span>
                    </div>
                </div>
                
                <div style="margin-top: 40px; text-align: center; color: #666;">
                    <p>Xin cảm ơn quý khách!</p>
                </div>
            </div>
        </body>
        </html>
    `;
}

async function sendInvoiceEmail() {
    const recipientEmail = document.getElementById('recipientEmail').value.trim();
    const emailSubject = document.getElementById('emailSubject').value.trim() || 'Hóa đơn bán hàng';
    const emailMessage = document.getElementById('emailMessage').value.trim();
    
    if (!recipientEmail) {
        alert('Vui lòng nhập email người nhận!');
        return;
    }
    
    if (!isValidEmail(recipientEmail)) {
        alert('Vui lòng nhập email hợp lệ!');
        return;
    }

    // EmailJS がロードされているか確認
    if (typeof emailjs === 'undefined') {
        alert('EmailJS が読み込まれていません。インターネット接続を確認して、再度お試しください。');
        return;
    }

    try {
        // EmailJS 初期化（Public Key を設定する必要があります）
        // YOUR_PUBLIC_KEY を EmailJS の Public Key に置き換えてください
        // emailjs.init("YOUR_PUBLIC_KEY");
        
        const invoiceHTML = generateInvoiceHTML();
        
        // EmailJS 用テンプレートパラメータ
        const templateParams = {
            to_email: recipientEmail || EMAIL_CONFIG.defaultTo,
            from_email: EMAIL_CONFIG.defaultFrom,
            subject: emailSubject,
            message: emailMessage || 'Xin chào, gửi kèm hóa đơn bán hàng.',
            invoice_html: invoiceHTML,
            invoice_number: document.getElementById('invoiceNumber').value,
            customer_name: document.getElementById('customerName').value
        };

        // EmailJS でメール送信
        // Service ID, Template ID, Public Key の設定が必要です
        // emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', templateParams)
        //     .then(function(response) {
        //         alert('Hóa đơn đã được gửi thành công!');
        //         closeEmailModal();
        //     }, function(error) {
        //         alert('Lỗi khi gửi email: ' + JSON.stringify(error));
        //     });

        // Tạm thời hiển thị thông báo hướng dẫn
        alert('Tính năng gửi email cần được cấu hình EmailJS.\n\n' +
              'Vui lòng:\n' +
              '1. Đăng ký tài khoản tại https://www.emailjs.com\n' +
              '2. Tạo Service và Template\n' +
              '3. Cập nhật Public Key, Service ID và Template ID trong file script.js (dòng ~950-960)\n' +
              '4. Uncomment các dòng code gửi email');
        
        // Hiển thị preview email trong console để test
        console.log('Email sẽ được gửi đến:', recipientEmail);
        console.log('Tiêu đề:', emailSubject);
        console.log('Nội dung hóa đơn:', invoiceHTML);
        
    } catch (error) {
        alert('Lỗi khi gửi email: ' + error.message);
    }
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}
const showBtn = document.getElementById("showBtn");
const dialog = document.getElementById("myDialog");
const closeBtn = document.getElementById("closeBtn");

const titleEl = document.getElementById("dialogTitle");
const bodyEl = document.getElementById("dialogBody");

// Hiển thị dialog, lấy dữ liệu đang nhập trên form
showBtn.addEventListener("click", () => {
  const kubun = document.getElementById("区分")?.value.trim() || "";
  const fileName = document.getElementById("ファイル名")?.value.trim() || "";
  const invoiceDate = document.getElementById("invoiceDate")?.value.trim() || "";

  const bodyText =
    `依頼区分: ${kubun || "未入力"}\n` +
    `ファイル名: ${fileName || "未入力"}\n` +
    `納品希望日: ${invoiceDate || "未入力"}`;

  showMessage("Thông báo", bodyText);
});

closeBtn.addEventListener("click", () => dialog.close());

function showMessage(titleText, bodyText) {
  titleEl.textContent = titleText;
  bodyEl.textContent = bodyText;
  dialog.showModal();
}
