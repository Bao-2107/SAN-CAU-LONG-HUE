import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { 
    ChevronLeft, Clock, MapPin, CalendarDays, Check,
    Phone, User, ShoppingBag, ChevronRight, Info, X, Heart, Sparkles
} from 'lucide-react';
import { venueApi } from '@/services/venue.service';
import { productApi, serviceApi } from '@/services/inventory.service';
import { operatingHourApi, OperatingHour } from '@/services/operating-hour.service';
import { bookingRequestApi } from '@/services/booking.service';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency, cn } from '@/lib/utils';
import { format, isSameDay, addDays, startOfDay } from 'date-fns';
import { voucherApi } from '@/services/voucher.service';
import { portalAuthApi } from '@/services/portal-auth.service';
import { HueStudentVerifyModal } from '@/components/portal/HueStudentVerifyModal';

interface Court { id: string; name: string; status: string; }
interface Product { id: string; name: string; price: number; stock: number; image?: string; }
interface Service { id: string; name: string; price: number; }

const PRICING_DAY_LABELS: Record<string, string> = {
    MONDAY: 'Thứ Hai',
    TUESDAY: 'Thứ Ba',
    WEDNESDAY: 'Thứ Tư',
    THURSDAY: 'Thứ Năm',
    FRIDAY: 'Thứ Sáu',
    SATURDAY: 'Thứ Bảy',
    SUNDAY: 'Chủ Nhật',
};

const MAX_BOOKING_DAYS = 14;
const WEEKDAY_SHORT_LABELS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

const getClampedBookingDate = (dateParam: string | null) => {
    const today = startOfDay(new Date());
    const maxDate = addDays(today, MAX_BOOKING_DAYS - 1);
    if (!dateParam) return today;
    const parsed = startOfDay(new Date(`${dateParam}T00:00:00`));
    if (Number.isNaN(parsed.getTime()) || parsed < today || parsed > maxDate) {
        return today;
    }
    return parsed;
};

const getNextHalfHour = (time: string) => {
    const [hour, minute] = time.split(':').map(Number);
    const nextMinute = minute + 30;
    const nextHour = hour + (nextMinute >= 60 ? 1 : 0);
    return `${String(nextHour).padStart(2, '0')}:${String(nextMinute % 60).padStart(2, '0')}`;
};

const getDurationLabel = (startTime: string, endTime: string) => {
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);
    const minutes = endHour * 60 + endMinute - (startHour * 60 + startMinute);
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return [
        hours > 0 ? `${hours} giờ` : '',
        remainingMinutes > 0 ? `${remainingMinutes} phút` : '',
    ].filter(Boolean).join(' ');
};



export default function PortalBookingVisual() {
    const { venueId, courtId } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { toast } = useToast();

    const [venue, setVenue] = useState<any>(null);

    
    


    const [courts, setCourts] = useState<Court[]>([]);
    const [bookings, setBookings] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const [selectedDate, setSelectedDate] = useState<Date>(() => getClampedBookingDate(searchParams.get('date')));
    const [scheduleRangeDays, setScheduleRangeDays] = useState<7 | 14>(7);
    const [selectedCourt, setSelectedCourt] = useState<Court | null>(null);
    const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
    const [slotPeriod, setSlotPeriod] = useState<'all' | 'morning' | 'afternoon' | 'evening'>('all');
    const [showPricing, setShowPricing] = useState(false);
    const [operatingHours, setOperatingHours] = useState<OperatingHour[]>([]);

    const timeSlots = useMemo(() => {
        if (!operatingHours || operatingHours.length === 0) {
            return []; // User expects no slots if admin hasn't set any
        }
        
        // Generate a superset of all possible slots from all active hours across any day
        // (visibleSlots will filter them per day)
        let slots = new Set<string>();
        operatingHours.forEach((oh) => {
            const [startHour, startMin] = oh.startTime.split(':').map(Number);
            const [endHour, endMin] = oh.endTime.split(':').map(Number);
            const startTotalMinutes = startHour * 60 + startMin;
            const endTotalMinutes = endHour * 60 + endMin;
            for (let m = startTotalMinutes; m < endTotalMinutes; m += 30) {
                const h = Math.floor(m / 60);
                const mins = m % 60;
                slots.add(`${h.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`);
            }
        });
        return Array.from(slots).sort();
    }, [operatingHours]);
    
    const visibleDates = useMemo(() => {
        const today = startOfDay(new Date());
        return Array.from({ length: scheduleRangeDays }, (_, index) => addDays(today, index));
    }, [scheduleRangeDays]);
    
    // Inventory
    const [products, setProducts] = useState<Product[]>([]);
    const [services, setServices] = useState<Service[]>([]);
    const [orderedItems, setOrderedItems] = useState<{ id: string; name: string; price: number; quantity: number; type: 'product' | 'service' }[]>([]);
    const [showInventory, setShowInventory] = useState(false);
    const [inventoryFilter, setInventoryFilter] = useState<'all' | 'product' | 'service'>('all');
    const inventoryScrollRef = useRef<HTMLDivElement | null>(null);

    const filteredInventoryItems = useMemo(() => {
        const taggedProducts = products.map((item) => ({ ...item, itemType: 'product' as const }));
        const taggedServices = services.map((item) => ({ ...item, itemType: 'service' as const }));
        if (inventoryFilter === 'product') return taggedProducts;
        if (inventoryFilter === 'service') return taggedServices;
        return [...taggedProducts, ...taggedServices];
    }, [products, services, inventoryFilter]);

    const scrollInventory = (direction: 'left' | 'right') => {
        inventoryScrollRef.current?.scrollBy({
            left: direction === 'left' ? -280 : 280,
            behavior: 'smooth',
        });
    };

    // Form
    const [showForm, setShowForm] = useState(false);
    const [bookingForm, setBookingForm] = useState({ name: '', phone: '', notes: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState<'VNPAY' | 'DEPOSIT_TRANSFER'>('VNPAY');
    const [paymentProof, setPaymentProof] = useState<string>('');
    const [paymentProofName, setPaymentProofName] = useState<string>('');
    const [voucherCodeInput, setVoucherCodeInput] = useState('');
    const [appliedVoucher, setAppliedVoucher] = useState<{code: string, discountAmount: number} | null>(null);
    const [isCheckingVoucher, setIsCheckingVoucher] = useState(false);
    const [availableLoyaltyPoints, setAvailableLoyaltyPoints] = useState(0);
    const [customerProfile, setCustomerProfile] = useState<any>(null);
    const [showHueModal, setShowHueModal] = useState(false);
    const [hueStudentIdInput, setHueStudentIdInput] = useState('');
    const [hueFacultyInput, setHueFacultyInput] = useState('Khoa Quản trị kinh doanh');
    const [isVerifyingHue, setIsVerifyingHue] = useState(false);
    const [redeemPoints, setRedeemPoints] = useState(0);
    const [isLoadingLoyaltyPoints, setIsLoadingLoyaltyPoints] = useState(false);
    const [favoriteCourtIds, setFavoriteCourtIds] = useState<string[]>(() => {
        if (localStorage.getItem('portalUserToken')) return [];
        try { return JSON.parse(localStorage.getItem('portal_favorite_courts') || '[]'); } catch { return []; }
    });
    const [transferDetails, setTransferDetails] = useState<{
        requestId: string; reference: string; amount: number; expiresAt: string; date: string;
        startTime: string; endTime: string; courtName: string;
    } | null>(null);

    useEffect(() => {
        if (!localStorage.getItem('portalUserToken')) return;
        let active = true;
        portalAuthApi.getFavorites()
            .then((favorites) => {
                if (!active) return;
                setFavoriteCourtIds(favorites.courtIds);
                localStorage.removeItem('portal_favorite_courts');
            })
            .catch((error) => {
                console.error('Không thể đồng bộ sân yêu thích vào tài khoản:', error);
            });
        return () => {
            active = false;
        };
    }, []);

    const toggleFavoriteCourt = async (courtId: string) => {
        const isFavorite = favoriteCourtIds.includes(courtId);
        if (localStorage.getItem('portalUserToken')) {
            try {
                const favorites = await portalAuthApi.setFavoriteCourt(courtId, !isFavorite);
                setFavoriteCourtIds(favorites.courtIds);
            } catch (error: any) {
                toast({ title: 'Không thể cập nhật sân yêu thích', description: error?.response?.data?.message, variant: 'error' });
            }
            return;
        }
        const next = isFavorite ? favoriteCourtIds.filter((id) => id !== courtId) : [...favoriteCourtIds, courtId];
        setFavoriteCourtIds(next);
        localStorage.setItem('portal_favorite_courts', JSON.stringify(next));
        toast({ title: 'Yêu thích trên thiết bị này', description: 'Đăng nhập để đồng bộ sân yêu thích với tài khoản.' });
    };

    // Pre-fill user
    useEffect(() => {
        const uPhone = localStorage.getItem('portalUserPhone');
        const uName = localStorage.getItem('portalUser');
        if (uPhone) setBookingForm(prev => ({ ...prev, phone: uPhone }));
        if (uName) {
            try {
                const p = JSON.parse(uName);
                if (p.name) setBookingForm(prev => ({ ...prev, name: p.name }));
            } catch {}
        }
    }, []);

    // Fetch Venue
    useEffect(() => {
        if (!venueId) return;
        venueApi.getById(venueId).then(res => {
            if (!res.isActive) {
                toast({ title: 'Cơ sở hiện không nhận đặt sân', variant: 'error' });
                navigate('/trang-chu');
                return;
            }
            setVenue(res);
        }).catch(() => {
            toast({ title: 'Không tìm thấy cơ sở', variant: 'error' });
            navigate(-1);
        });
    }, [venueId, navigate, toast]);

    // Fetch Availability
    useEffect(() => {
        if (!venue) return;
        const fetchAvailability = async () => {
            setLoading(true);
            setOperatingHours([]);
            setProducts([]);
            setServices([]);
            try {
                const dateStr = format(selectedDate, 'yyyy-MM-dd');
                const res = await venueApi.getAvailability(venue.id, dateStr);
                const availableCourts = res.courts;
                setCourts(availableCourts);
                setBookings(res.bookings);
                
                if (availableCourts.length > 0) {
                    setSelectedCourt(current => availableCourts.find(
                        (court: Court) => court.id === (courtId || current?.id),
                    ) || availableCourts[0]);
                } else {
                    setSelectedCourt(null);
                }
                
                setSelectedSlots([]);

                try {
                    const [prodRes, servRes, opRes] = await Promise.all([
                        productApi.getAll({ venueId: venue.id, isActive: true, limit: 1000 }),
                        serviceApi.getAll({ venueId: venue.id, isActive: true, limit: 1000 }),
                        operatingHourApi.getAll({ venueId: venue.id, isActive: true })
                    ]);
                    setProducts(prodRes.data || []);
                    setServices(servRes.data || []);
                    setOperatingHours(opRes.data || []);
                } catch {
                    setOperatingHours([]);
                    setProducts([]);
                    setServices([]);
                    toast({ title: 'Không thể tải giờ hoạt động hoặc dịch vụ', variant: 'error' });
                }

            } catch {
                toast({ title: 'Lỗi tải dữ liệu', variant: 'error' });
            } finally {
                setLoading(false);
            }
        };
        fetchAvailability();
    }, [venue, selectedDate, courtId, toast]);

    const visibleSlots = useMemo(() => {
        if (!venue) return timeSlots;

        const dayOfWeek = selectedDate.getDay(); // 0=Sun, 1=Mon...
        
        // Find matching operating hours for this day
        const activeHours = operatingHours.filter(oh => {
            try {
                const days = JSON.parse(oh.daysOfWeek);
                return days.includes(dayOfWeek);
            } catch(e) { return false; }
        });

        if (activeHours.length === 0) { return []; }

        // Return slots that fall within ANY of the active operating hours
        return timeSlots.filter(time => {
            return activeHours.some(oh => time >= oh.startTime && time < oh.endTime);
        });
    }, [venue, operatingHours, selectedDate]);

    const filteredTimeSlots = useMemo(() => visibleSlots.filter((time) => {
        const hour = Number(time.slice(0, 2));
        if (slotPeriod === 'morning') return hour < 12;
        if (slotPeriod === 'afternoon') return hour >= 12 && hour < 18;
        if (slotPeriod === 'evening') return hour >= 18;
        return true;
    }), [visibleSlots, slotPeriod]);

    
    const venueStatus = useMemo(() => {
        if (!venue) return { isOpen: false, label: 'Đang tải...', badge: 'bg-white/10 text-white border-white/20' };

        const now = new Date();
        const currentMins = now.getHours() * 60 + now.getMinutes();
        const openTime = venue.openTime || '06:00';
        const closeTime = venue.closeTime || '23:00';
        const [oH, oM] = openTime.split(':').map(Number);
        const [cH, cM] = closeTime.split(':').map(Number);
        const openMins = oH * 60 + oM;
        const closeMins = cH * 60 + cM;

        if (currentMins >= openMins && currentMins < closeMins) {
            return {
                isOpen: true,
                label: `🟢 Đang mở cửa (${openTime} - ${closeTime})`,
                badge: 'bg-emerald-500/20 text-emerald-100 border-emerald-400/40',
            };
        } else if (currentMins < openMins) {
            return {
                isOpen: false,
                label: `🔴 Chưa đến giờ mở cửa (Mở lúc ${openTime})`,
                badge: 'bg-amber-500/25 text-amber-100 border-amber-400/50',
            };
        } else {
            return {
                isOpen: false,
                label: `⚪ Đã đóng cửa hôm nay (Mở lại ${openTime})`,
                badge: 'bg-white/15 text-white/80 border-white/20',
            };
        }
    }, [venue]);

    const timeSlotCounts = useMemo(() => ({
        all: visibleSlots.length,
        morning: visibleSlots.filter((time) => Number(time.slice(0, 2)) < 12).length,
        afternoon: visibleSlots.filter((time) => {
            const hour = Number(time.slice(0, 2));
            return hour >= 12 && hour < 18;
        }).length,
        evening: visibleSlots.filter((time) => Number(time.slice(0, 2)) >= 18).length,
    }), [visibleSlots]);

    const sortedPricingRules = useMemo(() => (
        [...(venue?.pricingRules || [])].sort((a: any, b: any) =>
            b.priority - a.priority || a.name.localeCompare(b.name),
        )
    ), [venue?.pricingRules]);

    const getSlotPricePerHour = (time: string) => {
        const slotEnd = getNextHalfHour(time);
        const dayOfWeek = format(selectedDate, 'EEEE').toUpperCase();
        const matchingRule = sortedPricingRules.find((rule: any) =>
            (!rule.dayOfWeek || rule.dayOfWeek === dayOfWeek) &&
            (!rule.startTime || rule.startTime <= time) &&
            (!rule.endTime || rule.endTime >= slotEnd),
        );
        return matchingRule?.pricePerHour || 0;
    };

    const getSlotStatus = (time: string) => {
        if (!selectedCourt) return 'unavailable';

        const openTime = venue?.openTime || '06:00';
        const closeTime = venue?.closeTime || '23:00';
        if (time < openTime || time >= closeTime) return 'outside_hours';
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        const now = new Date();
        const nowStr = format(now, 'yyyy-MM-dd');
        const nowTime = format(now, 'HH:mm');
        
        if (dateStr === nowStr && time < nowTime) return 'past';
        
        const blockingSlot = bookings.find(b => 
            b.courtId === selectedCourt.id && 
            b.startTime <= time && 
            b.endTime > time
        );
        if (blockingSlot?.status === 'TOURNAMENT') return 'tournament';
        if (blockingSlot?.status === 'MAINTENANCE') return 'maintenance';
        if (blockingSlot?.slotType === 'HOLDING' || blockingSlot?.status === 'PENDING') return 'holding';
        if (blockingSlot) return 'booked';

        if (getSlotPricePerHour(time) <= 0) return 'unpriced';
        
        return 'available';
    };

    const slotStats = useMemo(() => {
        let available = 0;
        let holding = 0;
        for (const time of visibleSlots) {
            const status = getSlotStatus(time);
            if (status === 'available') available += 1;
            else if (status === 'holding') holding += 1;
        }
        return { available, holding };
    }, [visibleSlots, selectedCourt, bookings, selectedDate, venue]);

    const repeatApplied = useRef(false);
    useEffect(() => {
        const start = searchParams.get('startTime');
        const end = searchParams.get('endTime');
        if (repeatApplied.current || !selectedCourt || !start || !end || timeSlots.length === 0) return;
        repeatApplied.current = true;
        const slots: string[] = [];
        for (let time = start; time < end; time = getNextHalfHour(time)) slots.push(time);
        if (
            !slots.length ||
            getNextHalfHour(slots[slots.length - 1]) !== end ||
            slots.some((time) => !timeSlots.includes(time) || getSlotStatus(time) !== 'available')
        ) {
            toast({ title: 'Khung giờ cũ hiện không còn trống', description: 'Vui lòng chọn giờ khả dụng khác.', variant: 'error' });
            return;
        }
        setSelectedSlots(slots);
    }, [selectedCourt, timeSlots, bookings, selectedDate, searchParams, toast]);

    const handleSlotClick = (time: string) => {
        const status = getSlotStatus(time);
        if (status !== 'available') return;

        const selectedIndex = selectedSlots.indexOf(time);
        if (selectedIndex !== -1) {
            if (selectedSlots.length > 1 && selectedIndex > 0 && selectedIndex < selectedSlots.length - 1) {
                toast({
                    title: 'Giữ khung giờ liền nhau',
                    variant: 'error',
                });
                return;
            }
            setSelectedSlots(selectedIndex === 0 ? selectedSlots.slice(1) : selectedSlots.slice(0, -1));
            return;
        }

        if (selectedSlots.length > 0) {
            const firstSlot = selectedSlots[0];
            const lastSlot = selectedSlots[selectedSlots.length - 1];
            if (getNextHalfHour(time) !== firstSlot && getNextHalfHour(lastSlot) !== time) {
                toast({
                    title: 'Vui lòng chọn giờ liên tiếp',
                    variant: 'error',
                });
                return;
            }
        }
        setSelectedSlots([...selectedSlots, time].sort());
    };

    const handleProceedToCheckout = () => {
        const token = localStorage.getItem('portalUserToken');
        const phone = localStorage.getItem('portalUserPhone');
        if (!token || !phone) {
            toast({ title: 'Vui lòng đăng nhập để đặt sân', variant: 'error' });
            navigate('/dang-nhap');
            return;
        }
        setShowForm(true);
    };

    const totalAmount = useMemo(() => {
        if (!selectedCourt || selectedSlots.length === 0 || !venue) return 0;
        let total = 0;
        const lastSelectedSlot = selectedSlots[selectedSlots.length - 1];
        const bookingEndTime = getNextHalfHour(lastSelectedSlot);
        for (let slot = selectedSlots[0]; slot < bookingEndTime; slot = getNextHalfHour(slot)) {
            total += getSlotPricePerHour(slot) / 2;
        }
        for (const item of orderedItems) {
            total += item.price * item.quantity;
        }
        return total;
    }, [selectedSlots, selectedCourt, venue, selectedDate, orderedItems, sortedPricingRules]);

    const itemsAmount = orderedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const courtAmount = Math.max(0, totalAmount - itemsAmount);
    const isHueMember = Boolean(customerProfile?.isVerifiedHue);
    const hueDiscount = isHueMember ? Math.round(courtAmount * 0.20) : 0;
    const maxRedeemPoints = Math.max(0, Math.min(
        availableLoyaltyPoints,
        Math.floor((courtAmount * 0.2) / 100),
    ));
    const safeRedeemPoints = Math.min(redeemPoints, maxRedeemPoints);
    const loyaltyDiscount = safeRedeemPoints * 100;
    const finalAmount = Math.max(0, totalAmount - (appliedVoucher?.discountAmount || 0) - loyaltyDiscount - hueDiscount);
    useEffect(() => {
        if (redeemPoints > maxRedeemPoints) setRedeemPoints(maxRedeemPoints);
    }, [redeemPoints, maxRedeemPoints]);
    useEffect(() => {
        setAppliedVoucher(null);
        setVoucherCodeInput('');
        setRedeemPoints(0);
    }, [totalAmount]);

    useEffect(() => {
        if (!localStorage.getItem('portalUserToken')) {
            setAvailableLoyaltyPoints(0);
            return;
        }
        let active = true;
        setIsLoadingLoyaltyPoints(true);
        portalAuthApi.getMe()
            .then((customer) => {
                if (active) {
                    setCustomerProfile(customer);
                    setAvailableLoyaltyPoints(Math.max(0, customer.points - customer.reservedPoints));
                }
            })
            .catch((error: any) => {
                if (active) {
                    toast({
                        title: 'Không thể tải điểm tích lũy',
                        description: error?.response?.data?.message || 'Vui lòng đăng nhập lại rồi thử lại.',
                        variant: 'error',
                    });
                }
            })
            .finally(() => {
                if (active) setIsLoadingLoyaltyPoints(false);
            });
        return () => { active = false; };
    }, [toast]);

    const bankTransferConfigured = Boolean(
        venue?.bankCode && venue?.bankAccountNumber && venue?.bankAccountName,
    );

    
    const handleVerifyHue = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!hueStudentIdInput.trim()) {
            toast({ title: 'Vui lòng nhập Mã số sinh viên (MSSV)', variant: 'error' });
            return;
        }
        setIsVerifyingHue(true);
        try {
            const res = await portalAuthApi.verifyHue({
                studentId: hueStudentIdInput.trim(),
                faculty: hueFacultyInput,
                customerType: 'STUDENT',
            });
            setCustomerProfile(res.data);
            setShowHueModal(false);
            toast({
                title: 'Xác thực thành công!',
                description: 'Đã kích hoạt ưu đãi giảm 20% giá sân cho Sinh viên HUE.',
                variant: 'success',
            });
        } catch (err: any) {
            toast({
                title: 'Xác thực thất bại',
                description: err?.response?.data?.message || 'Có lỗi xảy ra',
                variant: 'error',
            });
        } finally {
            setIsVerifyingHue(false);
        }
    };

    const handleCheckVoucher = async () => {
        if (!voucherCodeInput) {
            setAppliedVoucher(null);
            return;
        }
        setIsCheckingVoucher(true);
        try {
            const res = await voucherApi.validate(voucherCodeInput, totalAmount);
            setAppliedVoucher({
                code: res.voucher.code,
                discountAmount: res.discountAmount
            });
            toast({ title: 'Áp dụng mã thành công', variant: 'success' });
        } catch (error: any) {
            setAppliedVoucher(null);
            toast({ title: error?.response?.data?.message || 'Mã không hợp lệ', variant: 'error' });
        } finally {
            setIsCheckingVoucher(false);
        }
    };

    const handleBookingSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedSlots.length === 0 || !selectedCourt || !venue) return;
        if (!bookingForm.name || !bookingForm.phone) {
            toast({ title: 'Vui lòng điền đủ thông tin liên hệ', variant: 'error' });
            return;
        }
        if (paymentMethod === 'DEPOSIT_TRANSFER' && !bankTransferConfigured) {
            toast({ title: 'Cơ sở chưa cấu hình tài khoản nhận chuyển khoản', variant: 'error' });
            return;
        }
        const sortedSlots = [...selectedSlots].sort();
        const startTime = sortedSlots[0];
        const lastSlot = sortedSlots[sortedSlots.length - 1];
        let [h, m] = lastSlot.split(':').map(Number);
        let nextM = m + 30;
        let nextH = h;
        if (nextM >= 60) { nextM = 0; nextH += 1; }
        const endTime = `${String(nextH).padStart(2, '0')}:${String(nextM).padStart(2, '0')}`;

        setIsSubmitting(true);
        try {
            const dateStr = format(selectedDate, 'yyyy-MM-dd');
            const bookingRequest = await bookingRequestApi.createPublic({
                ...bookingForm,
                venueId: venue.id,
                courtId: selectedCourt.id,
                date: dateStr,
                startTime,
                endTime,
                paymentMethod,
                paymentAmount: finalAmount,
                paymentProof,
                orderedItems: orderedItems.length > 0 ? JSON.stringify(orderedItems) : undefined,
                voucherCode: appliedVoucher?.code,
                discountAmount: appliedVoucher?.discountAmount || 0,
                redeemPoints: safeRedeemPoints,
            });

            if (bookingForm.phone) {
                localStorage.setItem('portalUserPhone', bookingForm.phone);
                localStorage.setItem('portalUser', JSON.stringify({ name: bookingForm.name, phone: bookingForm.phone }));
                window.dispatchEvent(new Event('storage'));
            }

            

            if (paymentMethod === 'VNPAY' && finalAmount > 0) {
                toast({ title: 'Đang chuyển sang trang thanh toán VNPAY...' });
                const { payUrl } = await bookingRequestApi.createVnpayPayment(bookingRequest.id, finalAmount);
                if (!payUrl) {
                    throw new Error('VNPAY không trả về liên kết thanh toán. Vui lòng thử lại.');
                }
                window.location.assign(payUrl);
                return;
            }

            if (paymentMethod === 'DEPOSIT_TRANSFER') {
                if (!bookingRequest.transferReference || !bookingRequest.expiresAt) {
                    throw new Error('Không nhận được mã thanh toán từ hệ thống. Vui lòng liên hệ cơ sở trước khi chuyển khoản.');
                }
                setTransferDetails({
                    requestId: bookingRequest.id,
                    reference: bookingRequest.transferReference,
                    amount: bookingRequest.paymentAmount ?? finalAmount,
                    expiresAt: bookingRequest.expiresAt,
                    date: dateStr,
                    startTime,
                    endTime,
                    courtName: selectedCourt.name,
                });
                setShowForm(false);
                setSelectedSlots([]);
                venueApi.getAvailability(venue.id, dateStr)
                    .then((res) => setBookings(res.bookings))
                    .catch(() => {});
                toast({ title: 'Đã gửi yêu cầu đặt sân', description: 'Khung giờ đang được giữ chỗ trong 30 phút để chờ chuyển khoản & xác nhận.', variant: 'success' });
                return;
            }

            setShowForm(false);
            toast({
                title: finalAmount === 0 ? 'Yêu cầu không phát sinh thanh toán' : 'Đã gửi yêu cầu đặt sân thành công!',
                description: finalAmount === 0 ? 'Yêu cầu đang chờ cơ sở xác nhận.' : undefined,
                variant: 'success',
            });
            navigate('/trang-chu');
        } catch (error: any) {
            toast({
                title: paymentMethod === 'VNPAY' ? 'Không thể mở thanh toán VNPAY' : 'Có lỗi xảy ra',
                description: error?.response?.data?.message || error?.message || 'Vui lòng thử lại.',
                variant: 'error',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const updateItemQuantity = (item: Product | Service, type: 'product' | 'service', delta: number) => {
        setOrderedItems(prev => {
            const existing = prev.find(i => i.id === item.id && i.type === type);
            if (!existing) {
                if (type === 'product' && (item as Product).stock < 1) {
                    toast({ title: 'Sản phẩm đã hết hàng', variant: 'error' });
                    return prev;
                }
                if (delta > 0) return [...prev, { id: item.id, name: item.name, price: item.price, quantity: 1, type }];
                return prev;
            }
            const newQty = existing.quantity + delta;
            if (delta > 0 && type === 'product' && newQty > (item as Product).stock) {
                toast({ title: 'Số lượng vượt tồn kho hiện có', variant: 'error' });
                return prev;
            }
            if (newQty <= 0) return prev.filter(i => i.id !== item.id || i.type !== type);
            return prev.map(i => i.id === item.id && i.type === type ? { ...i, quantity: newQty } : i);
        });
    };

    // Render logic
    if (!venue) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="w-10 h-10 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 pb-36 font-sans lg:pb-10">
            {/* Compact Modern Venue Header */}
            <div className="relative overflow-hidden bg-gradient-to-r from-emerald-950 via-emerald-800 to-teal-700 text-white shadow-sm px-4 py-3.5 sm:px-6">
                <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-emerald-400/15 blur-2xl" />
                <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            onClick={() => navigate(-1)}
                            aria-label="Quay lại"
                            className="shrink-0 rounded-xl border border-white/15 bg-white/10 p-2 backdrop-blur-sm transition-colors hover:bg-white/20"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="truncate text-sm font-extrabold tracking-tight sm:text-base">🏸 {venue.name}</h1>
                                <span className={cn("inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[10px] font-bold backdrop-blur-sm", venueStatus.badge)}>
                                    {venueStatus.label}
                                </span>
                            </div>
                            <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-emerald-100/90">
                                <MapPin className="h-3 w-3 shrink-0" />
                                <span className="truncate">{venue.address}</span>
                                <span className="hidden sm:inline text-emerald-200/70">· {venue.openTime || '06:00'} – {venue.closeTime || '23:00'}</span>
                            </p>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                if (isHueMember) return;
                                if (!localStorage.getItem("portalUserToken")) {
                                    navigate("/dang-nhap");
                                } else {
                                    setShowHueModal(true);
                                }
                            }}
                            className={cn(
                                "hidden sm:inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold backdrop-blur-sm transition",
                                isHueMember
                                    ? "border-emerald-300/40 bg-emerald-400/20 text-emerald-50 cursor-default"
                                    : "border-white/20 bg-white/10 text-white hover:bg-white/20"
                            )}
                            title="Ưu đãi giảm 20% tiền sân cho Sinh viên & Giảng viên HUE"
                        >
                            <span>🎓</span>
                            <span>{isHueMember ? 'Đã áp dụng HUE -20%' : 'Ưu đãi HUE -20%'}</span>
                        </button>
                        <button
                            onClick={() => setShowPricing(true)}
                            className="flex shrink-0 items-center gap-1.5 rounded-xl border border-white/20 bg-white/15 px-3 py-1.5 text-xs font-bold shadow-sm backdrop-blur-sm transition-colors hover:bg-white/25"
                            title="Bảng giá"
                        >
                            <Info className="h-3.5 w-3.5" />
                            <span>Bảng giá</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-3 pt-4 sm:px-6">
                {!venueStatus.isOpen && (
                    <div className="mb-3 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2 text-xs text-amber-950 shadow-2xs">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                        <span>
                            Chưa đến giờ mở cửa — bạn đang sử dụng chế độ <strong>đặt giữ chỗ trước</strong> ({venue.openTime || '06:00'} – {venue.closeTime || '23:00'}).
                        </span>
                    </div>
                )}

                {/* Side-by-side on Desktop (Date & Court on left, Time Slots on right), Compact Stacked on Mobile */}
                <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-5">
                    {/* Left Panel: Date (7/14 days) + Court + Desktop Checkout */}
                    <aside className="mb-3 space-y-3 lg:sticky lg:top-[84px] lg:col-span-4 lg:mb-0">
                        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04),0_10px_28px_-14px_rgba(15,23,42,0.08)]">
                            {/* Date Selector */}
                            <div className="border-b border-slate-100 p-3.5 sm:p-4">
                                <div className="mb-3 flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                                            <CalendarDays className="h-4 w-4" />
                                        </span>
                                        <div>
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Bước 1 · Chọn ngày</p>
                                            <h2 className="text-sm font-extrabold text-slate-900 tabular-nums">
                                                {format(selectedDate, 'dd/MM/yyyy')}
                                            </h2>
                                        </div>
                                    </div>
                                    <div className="inline-flex rounded-xl bg-slate-100 p-0.5 text-[11px] font-bold">
                                        {([7, 14] as const).map((days) => (
                                            <button
                                                key={days}
                                                type="button"
                                                onClick={() => {
                                                    setScheduleRangeDays(days);
                                                    const maxVisible = addDays(startOfDay(new Date()), days - 1);
                                                    if (selectedDate > maxVisible) {
                                                        setSelectedDate(startOfDay(new Date()));
                                                        setSelectedSlots([]);
                                                    }
                                                }}
                                                className={cn(
                                                    "rounded-lg px-2.5 py-1 transition-all",
                                                    scheduleRangeDays === days
                                                        ? "bg-white text-emerald-800 shadow-xs"
                                                        : "text-slate-500 hover:text-slate-800"
                                                )}
                                            >
                                                {days} ngày
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* 1 horizontal compact strip on mobile, crisp 7-col grid on desktop */}
                                <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide lg:grid lg:grid-cols-7 lg:gap-1.5 lg:overflow-visible lg:pb-0" style={{ scrollbarWidth: 'none' }}>
                                    {visibleDates.map((day) => {
                                        const now = new Date();
                                        const isToday = isSameDay(day, now);
                                        const isSelected = isSameDay(day, selectedDate);
                                        const weekdayLabel = isToday ? 'Nay' : WEEKDAY_SHORT_LABELS[day.getDay()];
                                        return (
                                            <button
                                                key={format(day, 'yyyy-MM-dd')}
                                                type="button"
                                                onClick={() => {
                                                    setSelectedDate(day);
                                                    setSelectedSlots([]);
                                                }}
                                                aria-pressed={isSelected}
                                                className={cn(
                                                    "flex min-w-[52px] shrink-0 flex-col items-center justify-center rounded-xl border py-2 px-1 transition-all lg:min-w-0",
                                                    isSelected
                                                        ? "border-emerald-700 bg-gradient-to-b from-emerald-700 to-emerald-600 text-white shadow-sm shadow-emerald-900/15"
                                                        : isToday
                                                            ? "border-emerald-300 bg-emerald-50/70 text-emerald-900 hover:border-emerald-500"
                                                            : "border-slate-200/80 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50"
                                                )}
                                            >
                                                <span className={cn(
                                                    "text-[10px] font-bold uppercase leading-tight",
                                                    isSelected ? "text-emerald-100" : isToday ? "text-emerald-700" : "text-slate-400"
                                                )}>
                                                    {weekdayLabel}
                                                </span>
                                                <span className="mt-0.5 text-xs font-extrabold tabular-nums leading-tight">
                                                    {format(day, 'dd/MM')}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Court Selector */}
                            {courts.length > 0 && (
                                <div className="p-3.5 sm:p-4">
                                    <div className="mb-2.5 flex items-center justify-between gap-2">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Bước 2 · Chọn sân</p>
                                        {selectedCourt && (
                                            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200/60">
                                                {selectedCourt.name}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-hide lg:flex-wrap lg:overflow-visible" style={{ scrollbarWidth: 'none' }}>
                                        {courts.map(court => (
                                            <div key={court.id} className="flex shrink-0 items-center overflow-hidden rounded-xl shadow-2xs">
                                                <button
                                                    onClick={() => {
                                                        setSelectedCourt(court);
                                                        setSelectedSlots([]);
                                                    }}
                                                    className={cn(
                                                        "border px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-all",
                                                        selectedCourt?.id === court.id
                                                            ? "border-emerald-700 bg-emerald-700 text-white"
                                                            : "border-slate-200 bg-slate-50/80 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50"
                                                    )}
                                                >
                                                    {court.name}
                                                </button>
                                                <button
                                                    type="button"
                                                    aria-label={favoriteCourtIds.includes(court.id) ? `Bỏ yêu thích ${court.name}` : `Yêu thích ${court.name}`}
                                                    onClick={() => void toggleFavoriteCourt(court.id)}
                                                    className={cn(
                                                        "border-y border-r px-2 py-1.5 transition-colors",
                                                        favoriteCourtIds.includes(court.id)
                                                            ? "border-emerald-700 bg-emerald-700 text-rose-200"
                                                            : "border-slate-200 bg-slate-50/80 text-slate-400 hover:bg-rose-50 hover:text-rose-500",
                                                    )}
                                                >
                                                    <Heart className={cn("h-3.5 w-3.5", favoriteCourtIds.includes(court.id) && "fill-current")} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Mobile compact HUE bar */}
                            {!isHueMember && (
                                <div className="flex items-center justify-between gap-2 border-t border-emerald-100 bg-emerald-50/70 px-3.5 py-2 sm:hidden">
                                    <span className="text-[11px] font-semibold text-emerald-950">🎓 Sinh viên/GV HUE giảm 20%</span>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (!localStorage.getItem("portalUserToken")) {
                                                navigate("/dang-nhap");
                                            } else {
                                                setShowHueModal(true);
                                            }
                                        }}
                                        className="shrink-0 rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white"
                                    >
                                        Xác thực
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Desktop Summary Card (always visible beside time slots) */}
                        <div className="hidden rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_10px_28px_-14px_rgba(15,23,42,0.08)] lg:block">
                            {selectedSlots.length > 0 && selectedCourt ? (
                                <div className="space-y-3.5">
                                    <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                                        <div>
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Tóm tắt đặt sân</p>
                                            <p className="mt-0.5 text-sm font-extrabold text-slate-900">
                                                {selectedCourt.name} · {format(selectedDate, 'dd/MM/yyyy')}
                                            </p>
                                            <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 tabular-nums">
                                                <Clock className="h-3.5 w-3.5" />
                                                <span>
                                                    {selectedSlots[0]} – {getNextHalfHour(selectedSlots[selectedSlots.length - 1])}
                                                </span>
                                                <span className="text-emerald-600/80 font-semibold">
                                                    ({getDurationLabel(selectedSlots[0], getNextHalfHour(selectedSlots[selectedSlots.length - 1]))})
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setSelectedSlots([])}
                                            className="rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                                        >
                                            Bỏ chọn
                                        </button>
                                    </div>

                                    <div className="space-y-1.5 text-xs">
                                        <div className="flex items-center justify-between text-slate-600">
                                            <span>Tiền sân ({selectedSlots.length} khung)</span>
                                            <span className="font-semibold tabular-nums text-slate-900">{formatCurrency(courtAmount)}</span>
                                        </div>
                                        {itemsAmount > 0 && (
                                            <div className="flex items-center justify-between text-slate-600">
                                                <span>Sản phẩm & dịch vụ</span>
                                                <span className="font-semibold tabular-nums text-slate-900">{formatCurrency(itemsAmount)}</span>
                                            </div>
                                        )}
                                        {hueDiscount > 0 && (
                                            <div className="flex items-center justify-between text-emerald-700">
                                                <span>Ưu đãi HUE (-20%)</span>
                                                <span className="font-bold tabular-nums">-{formatCurrency(hueDiscount)}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-3">
                                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Tổng thanh toán</span>
                                        <span className="text-xl font-black tabular-nums text-emerald-700">
                                            {appliedVoucher || loyaltyDiscount > 0 || hueDiscount > 0 ? formatCurrency(finalAmount) : formatCurrency(totalAmount)}
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleProceedToCheckout}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-600 py-3 text-sm font-bold text-white shadow-md shadow-emerald-900/15 transition-all hover:from-emerald-800 hover:to-emerald-700 active:scale-[0.98]"
                                    >
                                        <span>Tiếp tục đặt sân</span>
                                        <ChevronRight className="h-4 w-4" />
                                    </button>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center py-3 text-center">
                                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                        <Sparkles className="h-5 w-5" />
                                    </div>
                                    <p className="text-xs font-bold text-slate-700">Chưa chọn khung giờ</p>
                                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                                        Chọn một hoặc nhiều khung giờ liên tiếp bên phải để xem giá và đặt sân.
                                    </p>
                                </div>
                            )}
                        </div>
                    </aside>

                    {/* Right Panel: Time Slots Grid + Inventory */}
                    <div className="lg:col-span-8">
                        <section className="mb-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04),0_10px_28px_-14px_rgba(15,23,42,0.08)]">
                            {loading ? (
                                <div className="p-4 sm:p-5">
                                    <div className="mb-4 flex items-center justify-between">
                                        <div className="h-5 w-44 animate-pulse rounded-lg bg-slate-200" />
                                        <div className="h-5 w-36 animate-pulse rounded-lg bg-slate-100" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                                        {Array.from({ length: 12 }).map((_, idx) => (
                                            <div key={idx} className="h-14 animate-pulse rounded-xl bg-slate-100" />
                                        ))}
                                    </div>
                                </div>
                            ) : courts.length > 0 ? (
                                <>
                                    {/* Time Slots Header & Live Status Summary */}
                                    <div className="border-b border-slate-100 px-3.5 py-3.5 sm:px-5">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <div>
                                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Bước 3 · Chọn khung giờ</p>
                                                    <h3 className="text-sm font-black tracking-tight text-slate-900 sm:text-base">
                                                        {selectedCourt?.name} · {format(selectedDate, 'dd/MM')}
                                                    </h3>
                                                </div>
                                                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200/70">
                                                    {slotStats.available} khung trống
                                                </span>
                                                {slotStats.holding > 0 && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200/80">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                                                        {slotStats.holding} giữ chỗ
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-600">
                                                <span className="inline-flex items-center gap-1">
                                                    <span className="h-2 w-2 rounded-full border border-emerald-500 bg-white" />
                                                    Trống
                                                </span>
                                                <span className="inline-flex items-center gap-1">
                                                    <span className="h-2 w-2 rounded-full bg-emerald-600" />
                                                    Đang chọn
                                                </span>
                                                <span className="inline-flex items-center gap-1">
                                                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                                                    Đang giữ chỗ
                                                </span>
                                                <span className="inline-flex items-center gap-1">
                                                    <span className="h-2 w-2 rounded-full bg-rose-400" />
                                                    Đã có lịch
                                                </span>
                                                <span className="inline-flex items-center gap-1">
                                                    <span className="h-2 w-2 rounded-full bg-slate-300" />
                                                    Đã qua
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-3.5 sm:p-5">
                                        {visibleSlots.length === 0 ? (
                                            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
                                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">🕒</div>
                                                <p className="mt-3 font-semibold text-slate-800">Không có giờ hoạt động</p>
                                                <p className="mt-1 text-sm text-slate-500">Cơ sở không mở cửa vào ngày bạn đã chọn.</p>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="mb-4 inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
                                                    {([
                                                        { value: 'all', label: 'Tất cả' },
                                                        { value: 'morning', label: 'Sáng' },
                                                        { value: 'afternoon', label: 'Chiều' },
                                                        { value: 'evening', label: 'Tối' },
                                                    ] as const).map(period => (
                                                        <button
                                                            key={period.value}
                                                            type="button"
                                                            onClick={() => setSlotPeriod(period.value)}
                                                            className={cn(
                                                                "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition",
                                                                slotPeriod === period.value
                                                                    ? "bg-white text-emerald-800 shadow-xs"
                                                                    : "text-slate-600 hover:text-slate-900"
                                                            )}
                                                        >
                                                            {period.label}
                                                            <span className={cn(
                                                                "rounded-full px-1.5 py-0.5 text-[10px] tabular-nums",
                                                                slotPeriod === period.value ? "bg-emerald-50 text-emerald-700" : "bg-slate-200/70 text-slate-500"
                                                            )}>
                                                                {timeSlotCounts[period.value]}
                                                            </span>
                                                        </button>
                                                    ))}
                                                </div>

                                                {filteredTimeSlots.length === 0 ? (
                                                    <div className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                                                        Không có khung giờ trong buổi này.
                                                    </div>
                                                ) : (
                                                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                                                        {filteredTimeSlots.map(time => {
                                                            const status = getSlotStatus(time);
                                                            const isSelected = selectedSlots.includes(time);
                                                            const slotHalfHourPrice = getSlotPricePerHour(time) / 2;
                                                            const isUnavailable = status === 'holding' || status === 'booked' || status === 'maintenance' || status === 'tournament' || status === 'past' || status === 'unavailable' || status === 'unpriced' || status === 'outside_hours';
                                                            const statusLabel = isSelected
                                                                ? 'Đã chọn'
                                                                : status === 'holding'
                                                                    ? 'Đang giữ chỗ'
                                                                    : status === 'booked'
                                                                        ? 'Đã có lịch'
                                                                        : status === 'maintenance'
                                                                            ? 'Bảo trì'
                                                                        : status === 'tournament'
                                                                            ? 'Tổ chức giải'
                                                                        : status === 'outside_hours'
                                                                            ? 'Chưa mở cửa'
                                                                        : status === 'past'
                                                                            ? 'Đã qua'
                                                                            : status === 'unpriced'
                                                                                ? 'Chưa có giá'
                                                                            : status === 'unavailable'
                                                                                ? 'Không khả dụng'
                                                                                : 'Trống';
                                                            return (
                                                                <button
                                                                    key={time}
                                                                    type="button"
                                                                    disabled={isUnavailable}
                                                                    onClick={() => handleSlotClick(time)}
                                                                    aria-pressed={isSelected}
                                                                    aria-label={`${time} đến ${getNextHalfHour(time)} · ${statusLabel}`}
                                                                    className={cn(
                                                                        "group relative flex flex-col justify-between gap-1 rounded-xl border px-3 py-2 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-1",
                                                                        isSelected && "border-emerald-700 bg-gradient-to-br from-emerald-700 to-emerald-600 text-white shadow-sm shadow-emerald-900/15",
                                                                        status === 'available' && !isSelected && "border-slate-200 bg-white text-slate-800 hover:-translate-y-0.5 hover:border-emerald-500 hover:bg-emerald-50/40 hover:shadow-xs",
                                                                        status === 'holding' && "cursor-not-allowed border-amber-300 bg-amber-50/90 text-amber-950",
                                                                        status === 'booked' && "cursor-not-allowed border-rose-200/80 bg-rose-50/70 text-rose-800",
                                                                        status === 'tournament' && "cursor-not-allowed border-violet-200 bg-violet-50 text-violet-800",
                                                                        (status === 'past' || status === 'maintenance' || status === 'unavailable' || status === 'unpriced' || status === 'outside_hours') && "cursor-not-allowed border-slate-200/70 bg-slate-100/75 text-slate-400"
                                                                    )}
                                                                >
                                                                    <div className="flex w-full items-center justify-between gap-1">
                                                                        <span className="whitespace-nowrap text-xs font-extrabold tabular-nums tracking-tight">
                                                                            {time}–{getNextHalfHour(time)}
                                                                        </span>
                                                                        {isSelected ? (
                                                                            <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white/25 text-white">
                                                                                <Check className="h-3 w-3 stroke-[3]" />
                                                                            </span>
                                                                        ) : status === 'holding' ? (
                                                                            <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500 animate-pulse" />
                                                                        ) : null}
                                                                    </div>
                                                                    <div className="flex w-full items-center justify-between gap-1">
                                                                        <span className={cn(
                                                                            "rounded-full px-1.5 py-0.5 text-[9px] font-bold leading-none",
                                                                            isSelected && "bg-white/20 text-white",
                                                                            status === 'available' && !isSelected && "bg-emerald-50 text-emerald-700",
                                                                            status === 'holding' && "bg-amber-100 text-amber-800",
                                                                            status === 'booked' && "bg-rose-100 text-rose-700",
                                                                            status === 'tournament' && "bg-violet-100 text-violet-700",
                                                                            (status === 'past' || status === 'maintenance' || status === 'unavailable' || status === 'unpriced' || status === 'outside_hours') && "bg-slate-200/80 text-slate-500"
                                                                        )}>
                                                                            {statusLabel}
                                                                        </span>
                                                                        {slotHalfHourPrice > 0 && status !== 'past' && status !== 'outside_hours' && (
                                                                            <span className={cn(
                                                                                "text-[10px] font-bold tabular-nums",
                                                                                isSelected ? "text-emerald-100" : status === 'available' ? "text-slate-500" : "opacity-60"
                                                                            )}>
                                                                                {Math.round(slotHalfHourPrice / 1000)}k
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
                                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-50">
                                        <span className="text-3xl">🏸</span>
                                    </div>
                                    <h3 className="mb-1 font-bold text-slate-800">Không có sân</h3>
                                    <p className="text-sm text-slate-500">Cơ sở này hiện chưa có sân nào được mở.</p>
                                </div>
                            )}
                        </section>

                        {!loading && courts.length > 0 && (
                            <>
                            
                            {/* Inventory Toggle */}
                            {(products.length > 0 || services.length > 0) && (
                                <section className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                    <button 
                                        onClick={() => setShowInventory(!showInventory)}
                                        aria-expanded={showInventory}
                                        className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition hover:bg-slate-50 sm:px-5"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-50 to-blue-100 text-blue-700">
                                                <ShoppingBag className="h-5 w-5" />
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="font-bold text-slate-900">Sản phẩm & dịch vụ</h3>
                                                <p className="mt-0.5 text-xs text-slate-500">Thêm tiện ích vào lịch đặt của bạn</p>
                                            </div>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-2">
                                            {orderedItems.length > 0 && (
                                                <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-blue-600 px-2 text-xs font-bold text-white">
                                                    {orderedItems.reduce((s, i) => s + i.quantity, 0)}
                                                </span>
                                            )}
                                            <ChevronRight className={cn("h-5 w-5 text-slate-400 transition-transform", showInventory && "rotate-90")} />
                                        </div>
                                    </button>
                                    
                                    {showInventory && (
                                        <div className="border-t border-slate-100 bg-slate-50/70 p-3 sm:p-4">
                                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                                <div className="inline-flex rounded-xl bg-slate-200/70 p-0.5 text-[11px] font-bold">
                                                    {([
                                                        { value: 'all', label: `Tất cả (${products.length + services.length})` },
                                                        { value: 'product', label: `Sản phẩm (${products.length})` },
                                                        { value: 'service', label: `Dịch vụ (${services.length})` },
                                                    ] as const).map((tab) => (
                                                        <button
                                                            key={tab.value}
                                                            type="button"
                                                            onClick={() => {
                                                                setInventoryFilter(tab.value);
                                                                inventoryScrollRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                                                            }}
                                                            className={cn(
                                                                "rounded-lg px-2.5 py-1 transition",
                                                                inventoryFilter === tab.value
                                                                    ? "bg-white text-slate-900 shadow-2xs"
                                                                    : "text-slate-600 hover:text-slate-900"
                                                            )}
                                                        >
                                                            {tab.label}
                                                        </button>
                                                    ))}
                                                </div>

                                                <div className="hidden sm:flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        aria-label="Cuộn sản phẩm sang trái"
                                                        onClick={() => scrollInventory('left')}
                                                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-2xs transition hover:border-emerald-300 hover:text-emerald-700"
                                                    >
                                                        <ChevronLeft className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        aria-label="Cuộn sản phẩm sang phải"
                                                        onClick={() => scrollInventory('right')}
                                                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-2xs transition hover:border-emerald-300 hover:text-emerald-700"
                                                    >
                                                        <ChevronRight className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>

                                            {filteredInventoryItems.length === 0 ? (
                                                <div className="rounded-xl border border-dashed border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
                                                    Không có mục nào trong nhóm này.
                                                </div>
                                            ) : (
                                                <div
                                                    ref={inventoryScrollRef}
                                                    className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2"
                                                >
                                                    {filteredInventoryItems.map((item: any) => {
                                                        const type = item.itemType;
                                                        const qty = orderedItems.find(i => i.id === item.id && i.type === type)?.quantity || 0;
                                                        const outOfStock = type === 'product' && item.stock < 1;
                                                        const atStockLimit = type === 'product' && qty >= item.stock;
                                                        return (
                                                            <article
                                                                key={`${type}-${item.id}`}
                                                                className={cn(
                                                                    "flex w-[220px] shrink-0 snap-start flex-col justify-between gap-3 rounded-2xl border bg-white p-3.5 shadow-2xs transition sm:w-[238px]",
                                                                    qty > 0 ? "border-emerald-400 ring-1 ring-emerald-200/70" : "border-slate-200"
                                                                )}
                                                            >
                                                                <div className="flex items-start justify-between gap-2">
                                                                    <div className="min-w-0">
                                                                        <span className={cn(
                                                                            "inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                                                                            type === 'product' ? "bg-sky-50 text-sky-700" : "bg-violet-50 text-violet-700",
                                                                        )}>
                                                                            {type === 'product' ? 'Sản phẩm' : 'Dịch vụ'}
                                                                        </span>
                                                                        <h4 className="mt-1.5 line-clamp-2 text-sm font-bold leading-snug text-slate-900">{item.name}</h4>
                                                                    </div>
                                                                    <div className="shrink-0 text-right">
                                                                        <p className="text-sm font-extrabold tabular-nums text-emerald-700">{formatCurrency(item.price)}</p>
                                                                        <p className="text-[10px] text-slate-500">/{item.unit || (type === 'product' ? 'cái' : 'lần')}</p>
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                                                                    <span className={cn("truncate text-[11px] font-medium", outOfStock ? "text-rose-600" : "text-slate-500")}>
                                                                        {type === 'product' ? outOfStock ? 'Hết hàng' : `Còn ${item.stock}` : 'Có sẵn'}
                                                                    </span>
                                                                    <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-0.5">
                                                                        <button
                                                                            type="button"
                                                                            aria-label={`Giảm số lượng ${item.name}`}
                                                                            disabled={qty === 0}
                                                                            onClick={() => updateItemQuantity(item, type, -1)}
                                                                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-base font-semibold text-slate-600 shadow-2xs transition hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                                                                        >−</button>
                                                                        <span className="min-w-5 text-center text-xs font-bold tabular-nums text-slate-900">{qty}</span>
                                                                        <button
                                                                            type="button"
                                                                            aria-label={`Tăng số lượng ${item.name}`}
                                                                            disabled={outOfStock || atStockLimit}
                                                                            onClick={() => updateItemQuantity(item, type, 1)}
                                                                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-base font-semibold text-slate-600 shadow-2xs transition hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                                                                        >+</button>
                                                                    </div>
                                                                </div>
                                                            </article>
                                                        );
                                                    })}
                                                </div>
                                            )}

                                            {orderedItems.length > 0 && (
                                                <div className="mt-3 flex items-center justify-between rounded-xl bg-blue-50 px-3.5 py-2.5 text-xs sm:text-sm">
                                                    <span className="font-semibold text-blue-900">Tạm tính sản phẩm & dịch vụ</span>
                                                    <span className="font-extrabold tabular-nums text-blue-800">{formatCurrency(itemsAmount)}</span>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </section>
                            )}

                            {/* Mobile Sticky Summary & Checkout Bar */}
                            {selectedSlots.length > 0 && (
                                <div className="fixed inset-x-3 bottom-[82px] z-30 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white/95 px-3.5 py-2.5 shadow-[0_10px_30px_rgba(15,23,42,0.16)] backdrop-blur-md lg:hidden">
                                    <div className="min-w-0">
                                        <p className="truncate text-xs font-bold text-gray-900">
                                            {selectedCourt?.name} · {selectedSlots[0]}-{getNextHalfHour(selectedSlots[selectedSlots.length - 1])}
                                        </p>
                                        <p className="text-sm font-black text-green-600">
                                            {appliedVoucher || loyaltyDiscount > 0 || hueDiscount > 0 ? formatCurrency(finalAmount) : formatCurrency(totalAmount)}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleProceedToCheckout}
                                        className="flex shrink-0 items-center gap-1 rounded-xl bg-green-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-green-200 transition-all hover:bg-green-700 active:scale-95"
                                    >
                                        Tiếp tục
                                        <ChevronRight className="h-4 w-4" />
                                    </button>
                                </div>
                            )}

                    </>
                )}
                    </div>
                </div>
            </div>

            

            {/* Booking Form Modal */}
            {showForm && (
                <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in">
                    <div className="bg-white w-full max-w-md sm:rounded-3xl rounded-t-3xl max-h-[90dvh] flex flex-col shadow-2xl animate-in slide-in-from-bottom-1/2">
                        <div className="relative flex items-center justify-center p-5 border-b border-gray-100 shrink-0">
                            <h2 className="text-xl font-black text-gray-800">Xác nhận đặt sân</h2>
                            <button onClick={() => setShowForm(false)} className="absolute right-4 p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500">
                                X
                            </button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto overscroll-contain touch-pan-y p-5 space-y-6">
                            {/* Summary Card */}
                            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-4 border border-green-100 shadow-inner">
                                <div className="flex items-center gap-3 border-b border-green-200/60 pb-3 mb-3">
                                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-xl">🏸</div>
                                    <div>
                                        <p className="font-bold text-green-900">{selectedCourt?.name}</p>
                                        <p className="text-xs text-green-700 font-medium">{format(selectedDate, 'dd/MM/yyyy')}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 text-green-800 font-medium text-sm mb-2">
                                    <Clock className="w-4 h-4" />
                                    {selectedSlots[0]} - {getNextHalfHour(selectedSlots[selectedSlots.length - 1])}
                                    <span className="text-green-700/70">
                                        ({getDurationLabel(selectedSlots[0], getNextHalfHour(selectedSlots[selectedSlots.length - 1]))})
                                    </span>
                                </div>
                                {orderedItems.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 mt-3">
                                        {orderedItems.map((item, idx) => (
                                            <span key={idx} className="text-[11px] font-bold text-emerald-800 bg-emerald-100/50 px-2.5 py-1 rounded-md border border-emerald-200/50">
                                                {item.name} x{item.quantity}
                                            </span>
                                        ))}
                                    </div>
                                )}
                                <div className="flex items-center justify-between text-lg font-black text-green-700 mt-3 pt-3 border-t border-green-200/60">
                                    <span>Tổng cộng</span>
                                    <span>
                                        {appliedVoucher ? (
                                            <span className="flex items-center gap-2">
                                                <span className="text-sm line-through text-green-700/50">{formatCurrency(totalAmount)}</span>
                                                {formatCurrency(finalAmount)}
                                            </span>
                                        ) : formatCurrency(totalAmount)}
                                    </span>
                                </div>
                            </div>

                            <form id="bookingForm" onSubmit={handleBookingSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1.5 ml-1">Họ tên *</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <User className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            required
                                            readOnly
                                            type="text"
                                            value={bookingForm.name}
                                            className="block w-full pl-11 pr-4 py-3.5 bg-gray-100 border border-gray-200 rounded-2xl text-sm text-gray-500 font-medium cursor-not-allowed"
                                            placeholder="Tên của bạn"
                                        />
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1.5 ml-1">Số điện thoại *</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <Phone className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            required
                                            readOnly
                                            type="tel"
                                            value={bookingForm.phone}
                                            className="block w-full pl-11 pr-4 py-3.5 bg-gray-100 border border-gray-200 rounded-2xl text-sm text-gray-500 font-medium cursor-not-allowed"
                                            placeholder="Số điện thoại liên hệ"
                                        />
                                    </div>
                                </div>

                                <div className="p-4 bg-green-50/50 border border-green-100 rounded-2xl">
                                    <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Mã khuyến mãi (Voucher)</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={voucherCodeInput}
                                            onChange={e => setVoucherCodeInput(e.target.value.toUpperCase().replace(/\s/g, ''))}
                                            placeholder="Nhập mã giảm giá..."
                                            className="flex-1 px-4 py-2.5 bg-white border border-green-200 rounded-xl text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500 uppercase"
                                            disabled={isCheckingVoucher}
                                        />
                                        <button
                                            type="button"
                                            onClick={handleCheckVoucher}
                                            disabled={isCheckingVoucher || !voucherCodeInput}
                                            className="px-4 py-2.5 bg-green-600 text-white rounded-xl text-sm font-bold disabled:bg-gray-300 transition-colors whitespace-nowrap"
                                        >
                                            {isCheckingVoucher ? 'Đang kiểm tra...' : 'Áp dụng'}
                                        </button>
                                    </div>
                                    {appliedVoucher && (
                                        <div className="mt-2 text-sm text-green-700 font-medium flex items-center gap-1.5">
                                            <span>✅</span> Đã áp dụng mã giảm giá. Giảm {formatCurrency(appliedVoucher.discountAmount)}
                                        </div>
                                    )}
                                </div>

                                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <label htmlFor="redeem-points" className="block text-sm font-bold text-amber-950">
                                                Dùng điểm tích lũy
                                            </label>
                                            <p className="mt-1 text-xs leading-5 text-amber-800">
                                                100 điểm = 10.000đ; tối đa giảm 20% tiền sân. Điểm chỉ trừ sau khi cơ sở duyệt và thanh toán đủ.
                                            </p>
                                        </div>
                                        <span className="whitespace-nowrap rounded-full bg-white px-3 py-1 text-xs font-bold text-amber-800">
                                            {isLoadingLoyaltyPoints ? 'Đang tải…' : `${availableLoyaltyPoints.toLocaleString('vi-VN')} điểm`}
                                        </span>
                                    </div>
                                    <div className="mt-3 flex items-center gap-3">
                                        <input
                                            id="redeem-points"
                                            type="number"
                                            min={0}
                                            max={maxRedeemPoints}
                                            step={1}
                                            value={safeRedeemPoints || ''}
                                            onChange={(event) => {
                                                const value = Number(event.target.value);
                                                setRedeemPoints(Number.isFinite(value) ? Math.max(0, Math.min(Math.floor(value), maxRedeemPoints)) : 0);
                                            }}
                                            disabled={isLoadingLoyaltyPoints || maxRedeemPoints === 0}
                                            placeholder={maxRedeemPoints > 0 ? `Tối đa ${maxRedeemPoints}` : 'Chưa đủ điều kiện'}
                                            className="min-w-0 flex-1 rounded-xl border border-amber-200 bg-white px-3 py-2.5 text-sm font-semibold text-gray-900 outline-none focus:ring-2 focus:ring-amber-400 disabled:bg-amber-100"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setRedeemPoints(maxRedeemPoints)}
                                            disabled={maxRedeemPoints === 0}
                                            className="rounded-xl bg-amber-700 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            Dùng tối đa
                                        </button>
                                    </div>
                                    {loyaltyDiscount > 0 && (
                                        <p className="mt-2 text-xs font-semibold text-emerald-800">
                                            Giảm {formatCurrency(loyaltyDiscount)}; còn {Math.max(0, availableLoyaltyPoints - safeRedeemPoints).toLocaleString('vi-VN')} điểm sau khi thanh toán thành công.
                                        </p>
                                    )}
                                </div>

                                {/* Ưu đãi Sinh viên / Cán bộ HUE */}
                                <div className="mb-4 overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-teal-50 to-white p-4 shadow-sm">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-2.5">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white text-lg shadow-sm">
                                                🎓
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                                                    Ưu đãi học đường HUE
                                                </p>
                                                <p className="text-sm font-black text-slate-900">
                                                    {isHueMember ? "Đã xác thực Sinh viên HUE" : "Dành cho Sinh viên Trường ĐH Kinh tế Huế"}
                                                </p>
                                            </div>
                                        </div>
                                        {isHueMember ? (
                                            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                                                -20% tiền sân
                                            </span>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => setShowHueModal(true)}
                                                className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 active:scale-95 transition-all"
                                            >
                                                Xác thực ngay
                                            </button>
                                        )}
                                    </div>
                                    {isHueMember ? (
                                        <div className="mt-3 flex items-center justify-between border-t border-emerald-100 pt-2.5 text-xs text-emerald-800">
                                            <span>MSSV: <strong>{customerProfile?.studentId || "Chính quy"}</strong> · {customerProfile?.faculty || "ĐH Kinh tế Huế"}</span>
                                            <span className="font-bold text-emerald-700">Tiết kiệm: -{formatCurrency(hueDiscount)}</span>
                                        </div>
                                    ) : (
                                        <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                                            Sinh viên và giảng viên HUE được giảm trực tiếp 20% tiền sân cho mọi khung giờ. Bấm xác thực để nhập MSSV/Khoa và nhận ưu đãi.
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Thanh toán</label>
                                    <div className="grid grid-cols-2 gap-2 sm:gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod('VNPAY')}
                                            className={cn(
                                                "min-w-0 py-2.5 px-2.5 sm:px-4 flex items-center justify-center gap-1.5 rounded-xl border transition-all",
                                                paymentMethod === 'VNPAY' ? "border-blue-500 bg-blue-50 text-blue-700 font-bold" : "border-gray-200 bg-white text-gray-600 font-medium hover:border-blue-200"
                                            )}
                                        >
                                            <span className="shrink-0 text-base sm:text-lg">💳</span>
                                            <span className="text-xs sm:text-sm">Thanh toán VNPay</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod('DEPOSIT_TRANSFER')}
                                            disabled={!bankTransferConfigured}
                                            className={cn(
                                                "min-w-0 py-2.5 px-2.5 sm:px-4 flex items-center justify-center gap-1.5 rounded-xl border transition-all disabled:cursor-not-allowed disabled:opacity-50",
                                                paymentMethod === 'DEPOSIT_TRANSFER' ? "border-green-500 bg-green-50 text-green-700 font-bold" : "border-gray-200 bg-white text-gray-600 font-medium hover:border-green-200"
                                            )}
                                        >
                                            <span className="shrink-0 text-base sm:text-lg">🏦</span>
                                            <span className="text-xs sm:text-sm">Chuyển khoản</span>
                                        </button>
                                    </div>
                                    {!bankTransferConfigured && (
                                        <p className="mt-2 text-xs text-amber-700">
                                            Chuyển khoản chưa được bật vì cơ sở chưa khai báo tài khoản nhận tiền trong quản trị.
                                        </p>
                                    )}

                                    {paymentMethod === 'DEPOSIT_TRANSFER' && (
                                        <div className="mt-4 p-5 border border-green-200 bg-green-50 rounded-2xl animate-in fade-in slide-in-from-top-2">
                                            {bankTransferConfigured ? (
                                                <div className="text-sm text-green-900">
                                                    <p className="font-bold">Thông tin thanh toán sẽ được tạo sau khi gửi yêu cầu</p>
                                                    <p className="mt-1 text-xs leading-5 text-green-800">
                                                        Mã QR sẽ chứa số tiền và mã tham chiếu riêng cho yêu cầu này. Vui lòng chuyển khoản trong 30 phút; cơ sở xác nhận sau khi đối soát thủ công.
                                                    </p>
                                                    <p className="mt-2 font-semibold">{venue.bankCode} · {venue.bankAccountNumber} · {venue.bankAccountName}</p>
                                                    <p className="mt-1 font-bold">Số tiền: {formatCurrency(finalAmount)}</p>
                                                </div>
                                            ) : (
                                                <p className="text-sm font-medium text-amber-800">
                                                    Cơ sở chưa cấu hình tài khoản nhận chuyển khoản. Vui lòng chọn VNPay hoặc liên hệ cơ sở.
                                                </p>
                                            )}

                                            <div className="flex flex-col items-start justify-center">
                                                <label className="text-sm font-bold text-gray-700 mb-2">Ảnh giao dịch (không bắt buộc)</label>
                                                <div className="flex items-center gap-3">
                                                    <label className="flex items-center gap-2 px-4 py-2 border-2 border-green-300 border-dashed rounded-xl cursor-pointer bg-white hover:bg-green-50 transition-colors">
                                                        <span className="text-green-600 font-bold text-xl leading-none">+</span>
                                                        <span className="text-sm font-bold text-green-700">Chọn ảnh</span>
                                                        <input 
                                                            type="file" className="hidden" accept="image/*"
                                                            onChange={(e) => {
                                                                const file = e.target.files?.[0];
                                                                if (file) {
                                                                    if (file.size > 5 * 1024 * 1024) {
                                                                        toast({ title: 'Ảnh quá lớn', description: 'Vui lòng chọn ảnh dưới 5MB', variant: 'error' });
                                                                        return;
                                                                    }
                                                                    setPaymentProofName(file.name);
                                                                    const reader = new FileReader();
                                                                    reader.onload = (ev) => ev.target?.result && setPaymentProof(ev.target.result as string);
                                                                    reader.readAsDataURL(file);
                                                                }
                                                            }}
                                                        />
                                                    </label>
                                                    {paymentProofName && (
                                                        <div className="text-sm text-green-700 font-medium flex items-center gap-1.5 max-w-[150px] truncate" title={paymentProofName}>
                                                            <span>✅</span> {paymentProofName}
                                                        </div>
                                                    )}
                                                </div>
                                                <p className="mt-2 text-xs text-gray-600">Ảnh giao dịch chỉ hỗ trợ đối soát; không tự động xác nhận đã thanh toán.</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </form>
                        </div>

                        <div className="p-4 border-t border-gray-100 shrink-0 bg-white sm:rounded-b-3xl pb-8 sm:pb-4">
                            <button
                                form="bookingForm"
                                disabled={isSubmitting}
                                type="submit"
                                className={cn(
                                    "w-full py-4 rounded-2xl font-black text-white text-base shadow-lg transition-all",
                                    isSubmitting ? "bg-gray-300 cursor-not-allowed shadow-none" : "bg-green-600 hover:bg-green-700 shadow-green-200 active:scale-95"
                                )}
                            >
                                {isSubmitting ? 'Đang xử lý...' : 'Xác nhận đặt sân'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {transferDetails && (
                <div className="fixed inset-0 z-[120] flex items-end justify-center bg-black/55 p-0 backdrop-blur-sm sm:items-center sm:p-4">
                    <section className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
                        <button
                            type="button"
                            aria-label="Đóng thông tin chuyển khoản"
                            onClick={() => setTransferDetails(null)}
                            className="absolute right-4 top-4 rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                        >
                            <X className="h-5 w-5" />
                        </button>
                        <div className="text-center">
                            <h2 className="text-xl font-black text-gray-900">Chuyển khoản để giữ sân</h2>
                            <p className="mt-1 text-sm text-gray-600">{venue.name} · {transferDetails.courtName} · {transferDetails.date} {transferDetails.startTime}-{transferDetails.endTime}</p>
                        </div>
                        <div className="mt-5 flex justify-center">
                            <img
                                src={`https://img.vietqr.io/image/${encodeURIComponent(venue.bankCode)}-${encodeURIComponent(venue.bankAccountNumber)}-compact2.png?amount=${Math.round(transferDetails.amount)}&addInfo=${encodeURIComponent(transferDetails.reference)}&accountName=${encodeURIComponent(venue.bankAccountName || '')}`}
                                alt="Mã QR chuyển khoản VietQR"
                                className="h-56 w-56 rounded-xl border border-gray-100 object-contain"
                            />
                        </div>
                        <div className="mt-4 space-y-2 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-950">
                            <p><span className="font-semibold">Ngân hàng:</span> {venue.bankCode}</p>
                            <p><span className="font-semibold">Số tài khoản:</span> {venue.bankAccountNumber}</p>
                            <p><span className="font-semibold">Chủ tài khoản:</span> {venue.bankAccountName}</p>
                            <p><span className="font-semibold">Số tiền:</span> {formatCurrency(transferDetails.amount)}</p>
                            <p><span className="font-semibold">Nội dung bắt buộc:</span> <span className="font-black">{transferDetails.reference}</span></p>
                            <p><span className="font-semibold">Hạn thanh toán:</span> {new Date(transferDetails.expiresAt).toLocaleString('vi-VN')}</p>
                        </div>
                        <p className="mt-3 text-xs leading-5 text-gray-600">
                            Mã QR đã điền sẵn số tiền và mã yêu cầu riêng. Hệ thống không kết nối tự động với ngân hàng; sân chỉ được xác nhận sau khi cơ sở đối soát và xác nhận khoản tiền thực nhận. Yêu cầu chưa thanh toán sẽ hết hạn sau 30 phút.
                        </p>
                        <button
                            type="button"
                            onClick={() => navigate('/trang-chu?tab=history')}
                            className="mt-5 w-full rounded-xl bg-emerald-700 px-4 py-3 font-bold text-white hover:bg-emerald-800"
                        >
                            Xong · xem lịch sử đặt sân
                        </button>
                    </section>
                </div>
            )}

            {/* Pricing Modal */}
            {showPricing && (
                <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in">
                    <div className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl animate-in slide-in-from-bottom-1/2 sm:rounded-3xl">
                        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-5 sm:p-6">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">{venue.name}</p>
                                <h2 className="mt-1 text-xl font-black tracking-tight text-slate-900">Bảng giá thuê sân</h2>
                                <p className="mt-1 text-sm text-slate-500">Giá được áp dụng theo ngày và khung giờ.</p>
                            </div>
                            <button onClick={() => setShowPricing(false)} aria-label="Đóng bảng giá" className="rounded-full p-2 text-slate-500 transition hover:bg-white hover:text-slate-900">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-slate-50/70 p-4 sm:p-5">
                            {venue.pricingRules && venue.pricingRules.length > 0 ? (
                                venue.pricingRules.map((rule: any) => (
                                    <article key={rule.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-200 hover:shadow-md">
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <h3 className="break-words font-bold text-slate-900">{rule.name}</h3>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {rule.dayOfWeek ? PRICING_DAY_LABELS[rule.dayOfWeek] || rule.dayOfWeek : 'Mọi ngày'}
                                                </p>
                                            </div>
                                            <div className="shrink-0 text-right">
                                                <p className="text-lg font-black leading-tight text-emerald-700">{formatCurrency(rule.pricePerHour)}</p>
                                                <p className="mt-0.5 text-[11px] font-medium text-slate-500">mỗi giờ</p>
                                            </div>
                                        </div>
                                        <div className="mt-3 flex flex-wrap items-center gap-2">
                                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800">
                                                <Clock className="h-3.5 w-3.5" />
                                                {rule.startTime && rule.endTime ? `${rule.startTime} – ${rule.endTime}` : 'Mọi khung giờ'}
                                            </span>
                                            <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600">
                                                30 phút · {formatCurrency(rule.pricePerHour / 2)}
                                            </span>
                                        </div>
                                        {rule.description && <p className="mt-3 border-t border-slate-100 pt-3 text-xs leading-5 text-slate-500">{rule.description}</p>}
                                    </article>
                                ))
                            ) : (
                                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
                                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100"><Info className="h-6 w-6 text-slate-400" /></span>
                                    <p className="mt-3 font-semibold text-slate-700">Chưa có bảng giá</p>
                                    <p className="mt-1 text-sm text-slate-500">Chọn giờ trống để xem giá tạm tính.</p>
                                </div>
                            )}
                        </div>
                        <div className="shrink-0 border-t border-slate-100 bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                            <button onClick={() => setShowPricing(false)} className="w-full rounded-xl bg-slate-900 py-3 font-bold text-white transition hover:bg-slate-800">
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Modal Xác thực Sinh viên HUE trên trang đặt sân */}
            <HueStudentVerifyModal
                isOpen={showHueModal}
                onClose={() => setShowHueModal(false)}
                onSuccess={(updatedProfile) => {
                    if (updatedProfile) {
                        setCustomerProfile(updatedProfile);
                    }
                }}
            />

        </div>
    );
}
