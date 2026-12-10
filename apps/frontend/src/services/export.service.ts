import api, { type ApiResponse } from './api';
import { customerApi, type Customer } from './customer.service';
import { invoiceApi, type Invoice } from './invoice.service';
import { productApi, type Product } from './inventory.service';
import type { Booking } from './booking.service';

interface PagedResult<T> {
    data: T[];
    pagination?: {
        page?: number;
        limit?: number;
        total?: number;
        totalPages?: number;
    };
}

export interface ExportOptions {
    reportType: 'revenue' | 'bookings' | 'customers' | 'inventory' | 'invoices';
    format: 'excel' | 'pdf' | 'csv';
    dateRange: {
        start: string;
        end: string;
    };
    includeDetails?: boolean;
    status?: string;
}

const BOOKING_STATUS_LABELS: Record<string, string> = {
    PENDING: 'Chờ xác nhận',
    CONFIRMED: 'Đã xác nhận',
    IN_PROGRESS: 'Đang chơi',
    COMPLETED: 'Hoàn thành',
    CANCELLED: 'Đã hủy',
    NO_SHOW: 'Không đến',
};

const INVOICE_STATUS_LABELS: Record<string, string> = {
    PENDING: 'Chờ thanh toán',
    PAID: 'Đã thanh toán',
    PARTIAL: 'Thanh toán một phần',
    REFUNDED: 'Đã hoàn tiền',
};

const MEMBERSHIP_TIER_LABELS: Record<string, string> = {
    BRONZE: 'Đồng',
    SILVER: 'Bạc',
    GOLD: 'Vàng',
    PLATINUM: 'Bạch kim',
};

async function fetchAllPages<T>(
    fetchPage: (page: number, limit: number) => Promise<PagedResult<T>>,
    limit = 500
): Promise<T[]> {
    const items: T[] = [];
    let page = 1;
    while (true) {
        const res = await fetchPage(page, limit);
        items.push(...(res.data || []));
        const totalPages = res.pagination?.totalPages ?? 1;
        if (page >= totalPages || (res.data || []).length === 0) break;
        page += 1;
    }
    return items;
}

async function fetchBookingsInRange(params: { startDate?: string; endDate?: string; status?: string }): Promise<Booking[]> {
    return fetchAllPages<Booking>(async (page, limit) => {
        const queryParams = new URLSearchParams();
        if (params.startDate) queryParams.append('startDate', params.startDate);
        if (params.endDate) queryParams.append('endDate', params.endDate);
        if (params.status) queryParams.append('status', params.status);
        queryParams.append('page', String(page));
        queryParams.append('limit', String(limit));

        const response = await api.get<ApiResponse<Booking[]> & { pagination: PagedResult<Booking>['pagination'] }>(
            `/bookings?${queryParams}`
        );
        return {
            data: response.data.data || [],
            pagination: response.data.pagination,
        };
    });
}

function getCollectedAmount(inv: Invoice): number {
    if (inv.paymentStatus === 'PAID') return inv.total || 0;
    if (inv.paymentStatus === 'PARTIAL') return (inv.paidAmount || 0) + (inv.depositAmount || 0);
    return 0;
}

function formatDateVN(value?: string): string {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleDateString('vi-VN');
}

function toIsoDateKey(value?: string): string {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

// CSV Generation
function generateCSV(headers: string[], rows: (string | number)[][]): string {
    const BOM = '\uFEFF'; // UTF-8 BOM for Excel
    const headerRow = headers.join(',');
    const dataRows = rows.map(row =>
        row.map(cell => {
            const str = String(cell ?? '');
            if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
        }).join(',')
    );
    return BOM + [headerRow, ...dataRows].join('\n');
}

// Generate and download file
function downloadFile(content: string | Blob, filename: string, mimeType: string) {
    const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// Format currency for export
function formatCurrencyForExport(value: number): string {
    return new Intl.NumberFormat('vi-VN').format(value || 0) + ' ₫';
}

function buildOutput(
    title: string,
    filePrefix: string,
    headers: string[],
    rows: (string | number)[][],
    format: ExportOptions['format'],
    dateRange: ExportOptions['dateRange'],
    timestamp: string
) {
    if (format === 'csv' || format === 'excel') {
        return {
            content: generateCSV(headers, rows),
            filename: `${filePrefix}_${timestamp}.csv`,
            mimeType: 'text/csv;charset=utf-8',
        };
    }
    return {
        content: generatePDFContent(title, headers, rows, dateRange),
        filename: `${filePrefix}_${timestamp}.html`,
        mimeType: 'text/html;charset=utf-8',
    };
}

// Main export function (uses real backend data)
export async function exportReport(options: ExportOptions): Promise<void> {
    const { reportType, format, dateRange, status } = options;
    const timestamp = new Date().toISOString().slice(0, 10);

    let output: { content: string; filename: string; mimeType: string };

    switch (reportType) {
        case 'revenue': {
            const [invoices, bookings] = await Promise.all([
                fetchAllPages<Invoice>((page, limit) =>
                    invoiceApi.getAll({ startDate: dateRange.start, endDate: dateRange.end, page, limit })
                ),
                fetchBookingsInRange({ startDate: dateRange.start, endDate: dateRange.end }),
            ]);

            const dailyMap = new Map<string, { revenue: number; bookings: number }>();
            const start = new Date(dateRange.start);
            const end = new Date(dateRange.end);
            if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())) {
                for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
                    dailyMap.set(toIsoDateKey(d.toISOString()), { revenue: 0, bookings: 0 });
                }
            }

            for (const inv of invoices) {
                const key = toIsoDateKey(inv.paidAt || inv.createdAt);
                if (!key) continue;
                const entry = dailyMap.get(key) || { revenue: 0, bookings: 0 };
                entry.revenue += getCollectedAmount(inv);
                dailyMap.set(key, entry);
            }

            for (const b of bookings) {
                if (b.status === 'CANCELLED') continue;
                const key = toIsoDateKey(b.date);
                if (!key) continue;
                const entry = dailyMap.get(key) || { revenue: 0, bookings: 0 };
                entry.bookings += 1;
                dailyMap.set(key, entry);
            }

            const sortedDates = Array.from(dailyMap.keys()).sort();
            const headers = ['Ngày', 'Doanh thu đã thu', 'Số lượt đặt sân'];
            const rows = sortedDates.map(dateKey => {
                const entry = dailyMap.get(dateKey)!;
                return [formatDateVN(dateKey), formatCurrencyForExport(entry.revenue), entry.bookings];
            });

            output = buildOutput('Báo cáo Doanh thu', 'bao-cao-doanh-thu', headers, rows, format, dateRange, timestamp);
            break;
        }

        case 'bookings': {
            const bookings = await fetchBookingsInRange({
                startDate: dateRange.start,
                endDate: dateRange.end,
                status,
            });
            const headers = ['Mã đặt sân', 'Khách hàng', 'SĐT', 'Cơ sở', 'Sân', 'Ngày', 'Giờ', 'Trạng thái', 'Tổng tiền'];
            const rows = bookings.map(b => [
                b.id,
                b.customer?.name || 'Khách lẻ',
                b.customer?.phone || '',
                b.court?.venue?.name || '',
                b.court?.name || '',
                formatDateVN(b.date),
                `${b.startTime} - ${b.endTime}`,
                BOOKING_STATUS_LABELS[b.status] || b.status,
                formatCurrencyForExport(b.totalAmount || 0),
            ]);

            output = buildOutput('Báo cáo Đặt sân', 'bao-cao-dat-san', headers, rows, format, dateRange, timestamp);
            break;
        }

        case 'invoices': {
            const invoices = await fetchAllPages<Invoice>((page, limit) =>
                invoiceApi.getAll({
                    startDate: dateRange.start,
                    endDate: dateRange.end,
                    paymentStatus: status,
                    page,
                    limit,
                })
            );
            const headers = ['Số hóa đơn', 'Khách hàng', 'SĐT', 'Ngày tạo', 'Tổng tiền', 'Đã thu', 'Phương thức', 'Trạng thái'];
            const rows = invoices.map(inv => [
                inv.invoiceNumber || inv.id,
                inv.customer?.name || 'Khách lẻ',
                inv.customer?.phone || '',
                formatDateVN(inv.createdAt),
                formatCurrencyForExport(inv.total || 0),
                formatCurrencyForExport(getCollectedAmount(inv)),
                inv.paymentMethod || '',
                INVOICE_STATUS_LABELS[inv.paymentStatus] || inv.paymentStatus,
            ]);

            output = buildOutput('Báo cáo Hóa đơn', 'bao-cao-hoa-don', headers, rows, format, dateRange, timestamp);
            break;
        }

        case 'customers': {
            const customers = await fetchAllPages<Customer>((page, limit) =>
                customerApi.getAll({ page, limit })
            );
            const headers = ['Mã KH', 'Họ tên', 'Điện thoại', 'Email', 'Hạng', 'Điểm tích lũy', 'Tổng lượt đặt', 'Tổng chi tiêu', 'Ngày tạo'];
            const rows = customers.map(c => [
                c.id,
                c.name,
                c.phone,
                c.email || '',
                c.membershipTier ? (MEMBERSHIP_TIER_LABELS[c.membershipTier] || c.membershipTier) : 'Thường',
                c.points ?? 0,
                c.totalBookings ?? 0,
                formatCurrencyForExport(c.totalSpent || 0),
                formatDateVN(c.createdAt),
            ]);

            output = buildOutput('Báo cáo Khách hàng', 'bao-cao-khach-hang', headers, rows, format, dateRange, timestamp);
            break;
        }

        case 'inventory': {
            const products = await fetchAllPages<Product>((page, limit) =>
                productApi.getAll({ page, limit })
            );
            const headers = ['Tên sản phẩm', 'Cơ sở', 'Tồn kho', 'Đơn vị', 'Giá bán', 'Trạng thái'];
            const rows = products.map(p => [
                p.name,
                p.venue?.name || '',
                p.stock ?? 0,
                p.unit || '',
                formatCurrencyForExport(p.price || 0),
                p.isActive ? 'Đang bán' : 'Ngừng bán',
            ]);

            output = buildOutput('Báo cáo Tồn kho', 'bao-cao-ton-kho', headers, rows, format, dateRange, timestamp);
            break;
        }

        default:
            throw new Error(`Unsupported report type: ${reportType}`);
    }

    downloadFile(output.content, output.filename, output.mimeType);
}

// Generate printable HTML for PDF
function generatePDFContent(
    title: string,
    headers: string[],
    rows: (string | number)[][],
    dateRange: { start: string; end: string }
): string {
    return `
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <title>${title}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', Arial, sans-serif; 
            padding: 40px;
            color: #1a1a2e;
            background: #fff;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 2px solid #6366f1;
        }
        .header h1 {
            font-size: 28px;
            color: #6366f1;
            margin-bottom: 8px;
        }
        .header p {
            color: #666;
            font-size: 14px;
        }
        .meta {
            display: flex;
            justify-content: space-between;
            margin-bottom: 20px;
            font-size: 13px;
            color: #666;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #e5e5e5;
        }
        th {
            background: #f8f9fa;
            font-weight: 600;
            color: #333;
            font-size: 13px;
        }
        td {
            font-size: 13px;
        }
        tr:hover {
            background: #f8f9fa;
        }
        .footer {
            margin-top: 40px;
            text-align: center;
            font-size: 12px;
            color: #999;
            padding-top: 20px;
            border-top: 1px solid #e5e5e5;
        }
        @media print {
            body { padding: 20px; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>🏸 ${title}</h1>
        <p>Hệ thống Quản lý Sân Cầu Lông</p>
    </div>
    
    <div class="meta">
        <span>Từ: ${dateRange.start} - Đến: ${dateRange.end}</span>
        <span>Xuất ngày: ${new Date().toLocaleDateString('vi-VN')}</span>
    </div>
    
    <table>
        <thead>
            <tr>
                ${headers.map(h => `<th>${h}</th>`).join('')}
            </tr>
        </thead>
        <tbody>
            ${rows.map(row => `
                <tr>
                    ${row.map(cell => `<td>${cell}</td>`).join('')}
                </tr>
            `).join('')}
        </tbody>
    </table>
    
    <div class="footer">
        <p>Báo cáo được tạo tự động bởi Hệ thống quản lý sân cầu lông</p>
    </div>
    
    <div class="no-print" style="margin-top: 20px; text-align: center;">
        <button onclick="window.print()" style="padding: 10px 30px; background: #6366f1; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px;">
            🖨️ In báo cáo / Lưu PDF
        </button>
    </div>
</body>
</html>
    `.trim();
}

// API compatibility for ReportsPage
export const exportApi = {
    async exportInvoices(params?: { startDate?: string; endDate?: string; status?: string }): Promise<void> {
        await exportReport({
            reportType: 'invoices',
            format: 'csv',
            status: params?.status,
            dateRange: {
                start: params?.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                end: params?.endDate || new Date().toISOString().split('T')[0],
            },
        });
    },

    async exportBookings(params?: { startDate?: string; endDate?: string; status?: string }): Promise<void> {
        await exportReport({
            reportType: 'bookings',
            format: 'csv',
            status: params?.status,
            dateRange: {
                start: params?.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                end: params?.endDate || new Date().toISOString().split('T')[0],
            },
        });
    },

    async exportCustomers(): Promise<void> {
        await exportReport({
            reportType: 'customers',
            format: 'csv',
            dateRange: {
                start: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                end: new Date().toISOString().split('T')[0],
            },
        });
    },

    async exportRevenueReport(month?: string): Promise<void> {
        const now = new Date();
        const start = month
            ? new Date(`${month}-01`)
            : new Date(now.getFullYear(), now.getMonth(), 1);
        const end = new Date(start.getFullYear(), start.getMonth() + 1, 0);

        await exportReport({
            reportType: 'revenue',
            format: 'csv',
            dateRange: {
                start: toIsoDateKey(start.toISOString()),
                end: toIsoDateKey(end.toISOString()),
            },
        });
    },
};
