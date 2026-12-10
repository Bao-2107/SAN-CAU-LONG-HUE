import bannerImg from "../static/nha-thi-dau-hue.jpg";
import logoHue from "../static/logo-hue.jpg";
import React, { useState, useEffect } from "react";
import { Page, Box, Text, Button, Icon, Modal, useSnackbar } from "zmp-ui";
import { useNavigate } from "zmp-ui";
import { authorize, getUserInfo, getPhoneNumber, getAccessToken } from "zmp-sdk";
import { API_BASE_URL } from "../config/api";
import { openPaymentLink } from "../utils/payment";

const getLocalDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const translateDays = (daysStr: string) => {
  if (!daysStr) return "Tất cả các ngày";

  if (daysStr.startsWith("[")) {
    try {
      const arr = JSON.parse(daysStr);
      const numMap: any = {
        0: "CN",
        1: "T2",
        2: "T3",
        3: "T4",
        4: "T5",
        5: "T6",
        6: "T7",
      };
      if (arr.length === 7) return "Tất cả các ngày";

      const sorted = arr.sort((a: number, b: number) => {
        if (a === 0) return 1;
        if (b === 0) return -1;
        return a - b;
      });
      return sorted.map((n: number) => numMap[n]).join(", ");
    } catch (e) {}
  }

  const map: any = {
    MONDAY: "T2",
    TUESDAY: "T3",
    WEDNESDAY: "T4",
    THURSDAY: "T5",
    FRIDAY: "T6",
    SATURDAY: "T7",
    SUNDAY: "CN",
  };
  return daysStr
    .split(",")
    .map((d: string) => map[d.trim()] || d)
    .join(", ");
};

const getOperatingStatus = (venue: any, targetDate: Date = new Date()) => {
  const dayOfWeek = targetDate.getDay();
  const dayNames = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
  const dayName = dayNames[dayOfWeek];

  const parseDays = (d: any): number[] => {
    if (!d) return [];
    if (Array.isArray(d)) return d;
    try {
      return JSON.parse(d);
    } catch {
      return [];
    }
  };

  const allHours = venue?.operatingHours || [];

  if (allHours.length === 0) {
    if (venue?.openTime && venue?.closeTime) {
      const currMins = targetDate.getHours() * 60 + targetDate.getMinutes();
      const [sH, sM] = venue.openTime.split(":").map(Number);
      const [eH, eM] = venue.closeTime.split(":").map(Number);
      const startM = sH * 60 + sM;
      const endM = eH * 60 + eM;
      const isOpen = currMins >= startM && currMins < endM;
      return {
        isOpen,
        text: `${venue.openTime} - ${venue.closeTime}`,
        statusLabel: isOpen
          ? "Đang mở cửa"
          : currMins < startM
          ? `Mở cửa lúc ${venue.openTime}`
          : "Đã đóng cửa",
        dayName,
        badgeType: isOpen ? "open" : currMins < startM ? "upcoming" : "closed",
      };
    }
    return {
      isOpen: false,
      text: "06:00 - 23:00",
      statusLabel: "Chưa cập nhật giờ",
      dayName,
      badgeType: "closed",
    };
  }

  // Lọc khung giờ hoạt động của ngày hôm nay
  const todayHours = allHours
    .filter((oh: any) => {
      if (oh.isActive === false) return false;
      const days = parseDays(oh.daysOfWeek);
      return days.includes(dayOfWeek);
    })
    .sort((a: any, b: any) => a.startTime.localeCompare(b.startTime));

  if (todayHours.length === 0) {
    return {
      isOpen: false,
      text: "Nghỉ hôm nay",
      statusLabel: "Đóng cửa hôm nay",
      dayName,
      badgeType: "closed",
    };
  }

  const currMins = targetDate.getHours() * 60 + targetDate.getMinutes();
  let isOpen = false;
  let nextOpenTime = "";
  let isDuringBreak = false;

  for (let i = 0; i < todayHours.length; i++) {
    const oh = todayHours[i];
    const [sH, sM] = oh.startTime.split(":").map(Number);
    const [eH, eM] = oh.endTime.split(":").map(Number);
    const startM = sH * 60 + sM;
    const endM = eH * 60 + eM;

    if (currMins >= startM && currMins < endM) {
      isOpen = true;
      break;
    }

    if (currMins < startM && !nextOpenTime) {
      nextOpenTime = oh.startTime;
      if (i > 0) isDuringBreak = true;
    }
  }

  const hoursText = todayHours
    .map((oh: any) => `${oh.startTime} - ${oh.endTime}`)
    .join(", ");

  let statusLabel = "Đã đóng cửa";
  let badgeType = "closed";

  if (isOpen) {
    statusLabel = "Đang mở cửa";
    badgeType = "open";
  } else if (isDuringBreak && nextOpenTime) {
    statusLabel = `Nghỉ trưa (mở ${nextOpenTime})`;
    badgeType = "upcoming";
  } else if (nextOpenTime) {
    statusLabel = `Mở cửa lúc ${nextOpenTime}`;
    badgeType = "upcoming";
  }

  return {
    isOpen,
    text: hoursText,
    statusLabel,
    dayName,
    badgeType,
  };
};

export default function HomePage() {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const [venues, setVenues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Trạng thái khi đặt sân
  const [selectedVenue, setSelectedVenue] = useState<any>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showBookingExtras, setShowBookingExtras] = useState(false);
  const [bookingDate, setBookingDate] = useState(() => {
    return getLocalDate(new Date());
  });

  const [bookingTime, setBookingTime] = useState("17:00");
  const [endTime, setEndTime] = useState("18:30");
  const [courts, setCourts] = useState<any[]>([]);
  const [selectedCourt, setSelectedCourt] = useState("");
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [detailTab, setDetailTab] = useState<"pricing" | "extras" | "info">("pricing");
  const [venueDetail, setVenueDetail] = useState<any>(null);
  const [customerName, setCustomerName] = useState(
    () => localStorage.getItem("quan-ly-san-cau-long_name") || ""
  );
  const [customerPhone, setCustomerPhone] = useState(
    () => localStorage.getItem("quan-ly-san-cau-long_phone") || ""
  );
  const [paymentMethod, setPaymentMethod] = useState("DEPOSIT_TRANSFER");

  // Quản lý chuyển khoản VietQR
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferDetails, setTransferDetails] = useState<any>(null);

  const handleCopy = (text: string, label: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      openSnackbar({ type: "success", text: `Đã sao chép ${label}!` });
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      openSnackbar({ type: "success", text: `Đã sao chép ${label}!` });
    }
  };

  // Quản lý tài khoản khách hàng
  const [currentUser, setCurrentUser] = useState<any>(() => {
    try {
      const stored = localStorage.getItem("portal_customer");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [zaloProfile, setZaloProfile] = useState<{ name?: string; avatar?: string } | null>(null);
  const [zaloQuickName, setZaloQuickName] = useState("");
  const [zaloQuickPhone, setZaloQuickPhone] = useState("");
  const [needsPhoneFallback, setNeedsPhoneFallback] = useState(false);

  const applyAuthSuccess = (payload: { token: string; customer: any }, avatar?: string) => {
    const customerWithAvatar = avatar ? { ...payload.customer, avatar } : payload.customer;
    localStorage.setItem("portal_token", payload.token);
    localStorage.setItem("portal_customer", JSON.stringify(customerWithAvatar));
    localStorage.setItem("quan-ly-san-cau-long_phone", customerWithAvatar.phone);
    setCurrentUser(customerWithAvatar);
    setCustomerPhone(customerWithAvatar.phone);
    setCustomerName(customerWithAvatar.name);
    setShowAuthModal(false);
    setNeedsPhoneFallback(false);
    openSnackbar({
      type: "success",
      text: `Xin chào ${customerWithAvatar.name}!`,
    });
  };

  const isZaloAppEnv = () => {
    if (typeof window === "undefined") return false;
    return (
      /Zalo/i.test(navigator.userAgent) ||
      Boolean((window as any).ZaloJavaScriptInterface) ||
      window.parent !== window
    );
  };

  const handleZaloQuickLogin = async () => {
    if (!isZaloAppEnv()) {
      openSnackbar({
        type: "warning",
        text: "Vui lòng mở ứng dụng trong Zalo để đăng ký thành viên bằng tài khoản Zalo đang dùng.",
      });
      return;
    }

    setAuthLoading(true);
    let profile: { name?: string; avatar?: string } = {};
    let phoneToken = "";
    let zaloAccessToken = "";

    try {
      try {
        const infoRes: any = await getUserInfo({ autoRequestPermission: true });
        const fetchedName = infoRes?.userInfo?.name?.trim();
        const fetchedAvatar = infoRes?.userInfo?.avatar?.trim();
        if (fetchedName || fetchedAvatar) {
          profile = {
            name: fetchedName || undefined,
            avatar: fetchedAvatar || undefined,
          };
        }
      } catch {
        // Người dùng từ chối cấp quyền hoặc đang chạy giả lập ngoài Zalo
      }

      let hasPhone = false;
      try {
        const phoneAuth: any = await authorize({ scopes: ["scope.userPhonenumber"] });
        hasPhone = phoneAuth?.["scope.userPhonenumber"] !== false;
      } catch {
        hasPhone = false;
      }

      if (hasPhone) {
        try {
          const [phoneRes, tokenRes]: any[] = await Promise.all([
            getPhoneNumber().catch(() => null),
            getAccessToken().catch(() => null),
          ]);
          phoneToken = phoneRes?.token || "";
          zaloAccessToken = typeof tokenRes === "string" ? tokenRes : "";
        } catch {
          // Chưa lấy được phoneToken trong môi trường dev
        }
      }

      if (phoneToken && zaloAccessToken) {
        const res = await fetch(`${API_BASE_URL}/portal-auth/zalo-login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: profile.name,
            phoneToken,
            zaloAccessToken,
          }),
        });
        const data = await res.json();
        if (data.success && data.data) {
          applyAuthSuccess(data.data, profile.avatar);
          return;
        }
      }

      // Nếu chưa lấy được token SĐT tự động từ Zalo, chỉ điền tên Zalo thật (không lấy tên/SĐT đặt sân vãng lai)
      setZaloProfile(profile);
      setZaloQuickName(profile.name || "");
      setZaloQuickPhone("");
      setNeedsPhoneFallback(true);
      setShowAuthModal(true);
    } catch {
      setZaloProfile(profile);
      setZaloQuickName(profile.name || "");
      setZaloQuickPhone("");
      setNeedsPhoneFallback(true);
      setShowAuthModal(true);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleZaloPhoneSubmit = async () => {
    const finalName = (zaloProfile?.name || zaloQuickName).trim();
    if (!finalName) {
      openSnackbar({ type: "warning", text: "Vui lòng nhập tên của bạn" });
      return;
    }
    if (!zaloQuickPhone.trim()) {
      openSnackbar({ type: "warning", text: "Vui lòng nhập số điện thoại Zalo của bạn" });
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/portal-auth/zalo-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: zaloQuickPhone.trim(),
          name: finalName,
        }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        applyAuthSuccess(data.data, zaloProfile?.avatar);
      } else {
        openSnackbar({
          type: "warning",
          text: data.message || "Không thể liên kết số điện thoại này",
        });
      }
    } catch {
      openSnackbar({ type: "error", text: "Không thể kết nối đến máy chủ" });
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("portal_token");
    localStorage.removeItem("portal_customer");
    setCurrentUser(null);
    setNeedsPhoneFallback(false);
    openSnackbar({ type: "success", text: "Đã đăng xuất tài khoản" });
  };

  // Dữ liệu sản phẩm & dịch vụ tại sân
  const [products, setProducts] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [selectedItems, setSelectedItems] = useState<{ [key: string]: number }>({});
  const [activeCatalogTab, setActiveCatalogTab] = useState<"all" | "products" | "services">("all");

  // Gọi API lấy danh sách sân, sản phẩm & dịch vụ từ Backend
  useEffect(() => {
    // 1. Lấy danh sách sân
    fetch(`${API_BASE_URL}/venues`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          const loadedVenues = data.data.items || data.data || [];
          setVenues(loadedVenues);

          // Nếu khách vừa chạm vào khung giờ trống ở trang Availability
          const preselectRaw = localStorage.getItem("zalo_preselect_booking");
          if (preselectRaw) {
            localStorage.removeItem("zalo_preselect_booking");
            try {
              const pre = JSON.parse(preselectRaw);
              const targetVenue =
                loadedVenues.find((v: any) => v.id === pre.venueId) ||
                loadedVenues[0];
              if (targetVenue) {
                setSelectedVenue(targetVenue);
                if (pre.date) setBookingDate(pre.date);
                if (pre.startTime) setBookingTime(pre.startTime);
                if (pre.endTime) setEndTime(pre.endTime);
                setShowBookingModal(true);
                fetch(
                  `${API_BASE_URL}/venues/${targetVenue.id}/availability?date=${pre.date || bookingDate}`
                )
                  .then((r) => r.json())
                  .then((availData) => {
                    if (availData.success && availData.data?.courts) {
                      setCourts(availData.data.courts);
                      setSelectedCourt(
                        pre.courtId || availData.data.courts[0]?.id || ""
                      );
                    }
                  })
                  .catch(() => {});
              }
            } catch {}
          }
        }
      })
      .catch((err) => {
        console.error("Lỗi lấy dữ liệu sân:", err);
        setVenues([]);
        openSnackbar({
          type: "warning",
          text: "Không thể tải danh sách cơ sở. Vui lòng kiểm tra kết nối rồi thử tải lại.",
        });
      })
      .finally(() => {
        setLoading(false);
      });

    // 2. Lấy danh sách sản phẩm
    fetch(`${API_BASE_URL}/products?isActive=true`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setProducts(data.data.items || data.data || []);
        }
      })
      .catch((err) => console.error("Lỗi lấy sản phẩm:", err));

    // 3. Lấy danh sách dịch vụ
    fetch(`${API_BASE_URL}/services?isActive=true`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setServices(data.data.items || data.data || []);
        }
      })
      .catch((err) => console.error("Lỗi lấy dịch vụ:", err));
  }, []);

  const handleViewDetail = (venue: any) => {
    setSelectedVenue(venue);
    setShowDetailModal(true);
    setVenueDetail(null);
    fetch(`${API_BASE_URL}/venues/${venue.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setVenueDetail(data.data);
        }
      })
      .catch(console.error);
  };

  const handleBookClick = (venue: any) => {
    setSelectedVenue(venue);
    setShowBookingModal(true);
    setSelectedItems({});
    setCourts([]);
    setSelectedCourt("");
    fetch(
      `${API_BASE_URL}/venues/${venue.id}/availability?date=${bookingDate}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data && data.data.courts) {
          setCourts(data.data.courts);
          if (data.data.courts.length > 0) setSelectedCourt(data.data.courts[0].id);
        }
      })
      .catch((err) => {
        console.error("Lỗi tải sân:", err);
      });
  };

  const handleItemQtyChange = (
    type: "product" | "service",
    id: string,
    delta: number,
    maxStock?: number
  ) => {
    const key = `${type}:${id}`;
    setSelectedItems((prev) => {
      const current = prev[key] || 0;
      const next = current + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      }
      if (maxStock !== undefined && next > maxStock) {
        openSnackbar({
          type: "warning",
          text: `Chỉ còn ${maxStock} sản phẩm trong kho!`,
        });
        return prev;
      }
      return { ...prev, [key]: next };
    });
  };

  const calculateItemsTotal = () => {
    let total = 0;
    for (const [key, qty] of Object.entries(selectedItems)) {
      if (qty <= 0) continue;
      const [type, id] = key.split(":");
      if (type === "product") {
        const p = products.find((prod) => prod.id === id);
        if (p) total += p.price * qty;
      } else if (type === "service") {
        const s = services.find((serv) => serv.id === id);
        if (s) total += s.price * qty;
      }
    }
    return total;
  };

  const handleQuickDuration = (minutes: number) => {
    if (!bookingTime) return;
    const [h, m] = bookingTime.split(":").map(Number);
    const totalMin = h * 60 + m + minutes;
    const nextH = Math.floor(totalMin / 60);
    const nextM = totalMin % 60;
    if (nextH <= 23) {
      setEndTime(
        `${String(nextH).padStart(2, "0")}:${String(nextM).padStart(2, "0")}`
      );
    }
  };

  const submitBooking = () => {
    if (
      !selectedCourt ||
      !bookingDate ||
      !bookingTime ||
      !customerName ||
      !customerPhone
    ) {
      openSnackbar({
        type: "warning",
        text: "Vui lòng nhập đầy đủ thông tin đặt sân!",
      });
      return;
    }

    if (!bookingTime || !endTime) {
      openSnackbar({
        type: "warning",
        text: "Vui lòng chọn đầy đủ giờ bắt đầu và kết thúc!",
      });
      return;
    }
    if (endTime <= bookingTime) {
      openSnackbar({
        type: "warning",
        text: "Giờ kết thúc phải lớn hơn giờ bắt đầu!",
      });
      return;
    }

    const [startH, startM] = bookingTime.split(":").map(Number);
    const [endH, endM] = endTime.split(":").map(Number);
    if (startM % 30 !== 0 || endM % 30 !== 0) {
      openSnackbar({
        type: "warning",
        text: "Khung giờ phải là bội số của 30 phút (Ví dụ: 17:00, 17:30)",
      });
      return;
    }

    const orderedItems = Object.entries(selectedItems)
      .filter(([_, qty]) => qty > 0)
      .map(([key, qty]) => {
        const [type, id] = key.split(":");
        return { id, quantity: qty, type };
      });

    localStorage.setItem("quan-ly-san-cau-long_phone", customerPhone);
    localStorage.setItem("quan-ly-san-cau-long_name", customerName);
    const token = localStorage.getItem("portal_token");
    const headers: any = { "Content-Type": "application/json" };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    fetch(`${API_BASE_URL}/booking-requests/public`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        venueId: selectedVenue.id,
        courtId: selectedCourt,
        name: customerName,
        phone: customerPhone,
        date: bookingDate,
        startTime: bookingTime,
        endTime: endTime,
        notes: "Đặt từ Zalo Mini App",
        paymentMethod: paymentMethod,
        orderedItems: orderedItems.length > 0 ? orderedItems : undefined,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (paymentMethod === "VNPAY" && data.data && data.data.id && data.data.paymentAmount > 0) {
            openSnackbar({
              type: "success",
              text: "Đang tạo liên kết thanh toán VNPAY Sandbox...",
            });
            fetch(`${API_BASE_URL}/vnpay/create-payment`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: data.data.id,
                amount: data.data.paymentAmount || 100000,
                source: "zalo",
              }),
            })
              .then((r) => r.json())
              .then(async (payData) => {
                if (payData.success && payData.payUrl) {
                  setShowBookingModal(false);
                  openSnackbar({
                    type: "success",
                    text: "Đang mở cổng thanh toán VNPAY Sandbox...",
                  });
                  await openPaymentLink(payData.payUrl);
                } else {
                  openSnackbar({
                    type: "warning",
                    text: payData.message || "Không tạo được liên kết thanh toán VNPay Sandbox.",
                  });
                }
              })
              .catch((error) => {
                console.error("Không thể tạo liên kết thanh toán VNPay:", error);
                openSnackbar({
                  type: "warning",
                  text: error instanceof Error ? error.message : "Không thể kết nối đến VNPay.",
                });
              });
          } else {
            setShowBookingModal(false);
            if (data.data && data.data.transferReference && data.data.paymentAmount > 0) {
              setTransferDetails({
                requestId: data.data.id,
                amount: data.data.paymentAmount || 0,
                reference: data.data.transferReference,
                expiresAt:
                  data.data.expiresAt ||
                  new Date(Date.now() + 30 * 60 * 1000).toISOString(),
                courtName:
                  courts.find((c) => c.id === selectedCourt)?.name ||
                  "Sân thi đấu",
                date: bookingDate,
                startTime: bookingTime,
                endTime: endTime,
              });
              setShowTransferModal(true);
            } else {
              openSnackbar({
                type: "success",
                text: data.data?.paymentAmount === 0
                  ? "Yêu cầu không phát sinh thanh toán; đang chờ cơ sở xác nhận."
                  : "Yêu cầu đặt sân đã được gửi thành công!",
              });
            }
          }
        } else {
          openSnackbar({
            type: "warning",
            text: data.message || "Lỗi gửi yêu cầu đặt sân",
          });
        }
      })
      .catch(() => {
        openSnackbar({
          type: "warning",
          text: "Không thể kết nối đến máy chủ!",
        });
      });
  };

  return (
    <Page className="page">
      {/* 1. Header Thương hiệu Đẳng Cấp Hiện Đại */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "#FFFFFF",
          padding: "12px 14px",
          borderRadius: "16px",
          marginBottom: "10px",
          boxShadow: "0 2px 8px rgba(15,23,42,0.04)",
          border: "1px solid #F1F5F9",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
          <img
            src={logoHue}
            alt="Logo ĐH Huế"
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              objectFit: "contain",
              border: "1.5px solid #E2E8F0",
              flexShrink: 0,
            }}
          />
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: "13px",
                fontWeight: "800",
                color: "#0F172A",
                lineHeight: "1.2",
                letterSpacing: "-0.2px",
              }}
            >
              SÂN CẦU LÔNG HUẾ
            </div>
            <div
              style={{
                fontSize: "10.5px",
                color: "#64748B",
                fontWeight: "500",
                marginTop: "1px",
              }}
            >
              Nhà Thi Đấu Đa Năng
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setNeedsPhoneFallback(false);
            setShowAuthModal(true);
          }}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "5px",
            backgroundColor: currentUser ? "#ECFDF5" : "#F8FAFC",
            border: `1px solid ${currentUser ? "#86EFAC" : "#E2E8F0"}`,
            padding: "5px 10px",
            borderRadius: "999px",
            fontSize: "11px",
            fontWeight: "700",
            color: currentUser ? "#047857" : "#1E293B",
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <span>👤</span>
          <span
            style={{
              maxWidth: "70px",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {currentUser ? currentUser.name.split(" ").slice(-1)[0] : "Guest"}
          </span>
        </button>
      </div>

      {/* 2. Hero Banner gọn & tập trung vào Đặt sân */}
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: "20px",
          background: "linear-gradient(135deg, #052E22 0%, #065F46 55%, #059669 100%)",
          color: "white",
          padding: "14px 16px",
          boxShadow: "0 12px 28px -10px rgba(6, 78, 59, 0.45)",
          marginBottom: "10px",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-30px",
            right: "-20px",
            width: "120px",
            height: "120px",
            borderRadius: "50%",
            backgroundColor: "rgba(167, 243, 208, 0.16)",
            filter: "blur(24px)",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            position: "relative",
            zIndex: 1,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                backgroundColor: "rgba(255, 255, 255, 0.14)",
                padding: "2px 8px",
                borderRadius: "999px",
                fontSize: "9.5px",
                fontWeight: "800",
                color: "#BEF264",
                letterSpacing: "0.4px",
                marginBottom: "6px",
              }}
            >
              ★ TIÊU CHUẨN BWF
            </span>

            <div
              style={{
                fontSize: "16px",
                fontWeight: "900",
                lineHeight: "1.2",
                color: "#FFFFFF",
                marginBottom: "4px",
              }}
            >
              Đặt sân nhanh <span style={{ color: "#BEF264" }}>chỉ 30 giây</span>
            </div>

            <div
              style={{
                fontSize: "11px",
                color: "rgba(236, 253, 245, 0.85)",
                lineHeight: "1.35",
                marginBottom: "10px",
              }}
            >
              Xem lịch trống theo thời gian thực · Giữ chỗ ngay
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => {
                  const target = document.querySelector(".venue-section");
                  target?.scrollIntoView({ behavior: "smooth" });
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  backgroundColor: "#BEF264",
                  color: "#052E22",
                  fontSize: "11px",
                  fontWeight: "800",
                  padding: "7px 12px",
                  borderRadius: "10px",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                <span>Đặt sân ngay</span>
                <span>›</span>
              </button>
              <button
                type="button"
                onClick={() => navigate("/availability")}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  backgroundColor: "rgba(255,255,255,0.14)",
                  color: "#FFFFFF",
                  fontSize: "11px",
                  fontWeight: "700",
                  padding: "7px 11px",
                  borderRadius: "10px",
                  border: "1px solid rgba(255,255,255,0.22)",
                  cursor: "pointer",
                }}
              >
                <span>Xem giờ trống</span>
              </button>
            </div>
          </div>

          <div style={{ flexShrink: 0, width: "102px" }}>
            <div
              style={{
                borderRadius: "14px",
                overflow: "hidden",
                border: "1.5px solid rgba(255, 255, 255, 0.35)",
                boxShadow: "0 6px 16px rgba(0, 0, 0, 0.25)",
                backgroundColor: "#064E3B",
              }}
            >
              <img
                src={bannerImg}
                alt="Nhà Thi Đấu Đa Năng HUE"
                style={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                  aspectRatio: "1/1",
                  objectFit: "cover",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Strip Ưu Đãi Sinh Viên ĐH Huế (-20%) */}
      <div
        onClick={() => {
          if (!currentUser) {
            setNeedsPhoneFallback(false);
            setShowAuthModal(true);
          }
        }}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          background: "linear-gradient(90deg, #FFFBEB 0%, #FEF3C7 100%)",
          border: "1px solid #FDE68A",
          borderRadius: "14px",
          padding: "10px 12px",
          marginBottom: "14px",
          cursor: currentUser ? "default" : "pointer",
        }}
      >
        <div
          style={{
            width: "32px",
            height: "32px",
            borderRadius: "10px",
            backgroundColor: "#F59E0B",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "16px",
            flexShrink: 0,
          }}
        >
          🎓
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: "12px", fontWeight: "800", color: "#92400E" }}>
            Giảm 20% tiền sân cho SV & Cán bộ HUE
          </div>
          <div style={{ fontSize: "10px", color: "#B45309", lineHeight: "1.3" }}>
            {currentUser?.isVerifiedHue
              ? "Tài khoản của bạn đã được kích hoạt ưu đãi -20%."
              : "Áp dụng cho tài khoản đã xác thực sinh viên/cán bộ Huế."}
          </div>
        </div>
      </div>

      {/* 5. Danh Sách Cơ Sở & Sân Thi Đấu */}
      <div className="venue-section" style={{ marginBottom: "20px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "10px",
          }}
        >
          <div
            style={{
              fontSize: "15px",
              fontWeight: "800",
              color: "#0F172A",
            }}
          >
            Cơ sở thi đấu ({venues.length})
          </div>
          <span
            style={{
              fontSize: "11px",
              color: "#059669",
              fontWeight: "600",
            }}
          >
            Sân đạt chuẩn
          </span>
        </div>

        {loading ? (
          <div
            style={{
              padding: "30px",
              textAlign: "center",
              color: "#94A3B8",
              backgroundColor: "white",
              borderRadius: "16px",
            }}
          >
            Đang đồng bộ dữ liệu sân từ máy chủ...
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {venues.map((venue) => {
              const opStatus = getOperatingStatus(venue);
              return (
              <div
                key={venue.id}
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: "16px",
                  padding: "16px",
                  boxShadow:
                    "0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.03)",
                  border: "1px solid #E2E8F0",
                }}
              >
                {/* Header cơ sở */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: "8px",
                  }}
                >
                  <div style={{ flex: 1, paddingRight: "8px" }}>
                    <div
                      style={{
                        fontSize: "14px",
                        fontWeight: "800",
                        color: "#0F172A",
                        lineHeight: "1.3",
                      }}
                    >
                      {venue.name}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        fontSize: "11px",
                        color: "#64748B",
                        marginTop: "4px",
                      }}
                    >
                      <Icon icon="zi-location" size={13} style={{ color: "#059669" }} />
                      <span>{venue.address}</span>
                    </div>
                  </div>

                  {/* Huy hiệu Báo Đang mở cửa / Đã đóng cửa theo thời gian thực */}
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      backgroundColor:
                        opStatus.badgeType === "open"
                          ? "#ECFDF5"
                          : opStatus.badgeType === "upcoming"
                          ? "#FFFBEB"
                          : "#FEF2F2",
                      border: `1px solid ${
                        opStatus.badgeType === "open"
                          ? "#A7F3D0"
                          : opStatus.badgeType === "upcoming"
                          ? "#FDE68A"
                          : "#FECACA"
                      }`,
                      padding: "4px 8px",
                      borderRadius: "14px",
                      flexShrink: 0,
                    }}
                  >
                    {opStatus.badgeType === "open" && <span className="live-dot" />}
                    {opStatus.badgeType === "upcoming" && (
                      <span
                        style={{
                          width: "6px",
                          height: "6px",
                          borderRadius: "50%",
                          backgroundColor: "#D97706",
                        }}
                      />
                    )}
                    {opStatus.badgeType === "closed" && (
                      <span
                        style={{
                          width: "6px",
                          height: "6px",
                          borderRadius: "50%",
                          backgroundColor: "#EF4444",
                        }}
                      />
                    )}
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: "700",
                        color:
                          opStatus.badgeType === "open"
                            ? "#047857"
                            : opStatus.badgeType === "upcoming"
                            ? "#B45309"
                            : "#DC2626",
                      }}
                    >
                      {opStatus.statusLabel}
                    </span>
                  </div>
                </div>

                {/* Dòng giờ hoạt động chi tiết */}
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    backgroundColor: "#F8FAFC",
                    border: "1px solid #E2E8F0",
                    padding: "4px 10px",
                    borderRadius: "8px",
                    fontSize: "11px",
                    color: "#334155",
                    margin: "4px 0 10px 0",
                  }}
                >
                  <span style={{ fontSize: "12px" }}>⏰</span>
                  <span>
                    <strong>{opStatus.dayName}:</strong> {opStatus.text}
                  </span>
                </div>

                {/* Chọn nhanh sân thi đấu nếu có */}
                {Array.isArray(venue.courts) && venue.courts.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "10px" }}>
                    {venue.courts.map((c: any) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          handleBookClick(venue);
                          setSelectedCourt(c.id);
                        }}
                        style={{
                          padding: "5px 10px",
                          borderRadius: "999px",
                          backgroundColor: "#ECFDF5",
                          border: "1px solid #A7F3D0",
                          color: "#047857",
                          fontSize: "11px",
                          fontWeight: "700",
                          cursor: "pointer",
                        }}
                      >
                        🏸 {c.name}
                      </button>
                    ))}
                  </div>
                )}

                {/* 2 Nút hành động trực quan */}
                <div style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
                  <button
                    type="button"
                    onClick={() => handleViewDetail(venue)}
                    style={{
                      flex: 1,
                      padding: "10px 0",
                      borderRadius: "10px",
                      backgroundColor: "#F8FAFC",
                      border: "1px solid #CBD5E1",
                      color: "#334155",
                      fontSize: "12px",
                      fontWeight: "700",
                      cursor: "pointer",
                    }}
                  >
                    Bảng giá & Chi tiết
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBookClick(venue)}
                    style={{
                      flex: 1.2,
                      padding: "10px 0",
                      borderRadius: "10px",
                      background:
                        "linear-gradient(135deg, #059669 0%, #047857 100%)",
                      border: "none",
                      color: "#FFFFFF",
                      fontSize: "12px",
                      fontWeight: "800",
                      boxShadow: "0 2px 6px rgba(5, 150, 105, 0.3)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "4px",
                    }}
                  >
                    <span>🏸 Đặt sân ngay</span>
                  </button>
                </div>
              </div>
            );
            })}
          </div>
        )}
      </div>

      {/* 6. Dịch vụ & Phụ kiện tại sân */}
      {(products.length > 0 || services.length > 0) && (
        <div style={{ marginBottom: "20px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "10px",
            }}
          >
            <div
              style={{
                fontSize: "15px",
                fontWeight: "800",
                color: "#0F172A",
              }}
            >
              🛍️ Dịch vụ & Phụ kiện tại sân
            </div>
            <span
              style={{
                fontSize: "11px",
                color: "#059669",
                fontWeight: "600",
              }}
            >
              Tiện ích đi kèm
            </span>
          </div>

          {/* Catalog Filter Tabs */}
          <div style={{ display: "flex", gap: "6px", marginBottom: "12px" }}>
            <button
              type="button"
              onClick={() => setActiveCatalogTab("all")}
              style={{
                padding: "5px 12px",
                borderRadius: "20px",
                fontSize: "11px",
                fontWeight: activeCatalogTab === "all" ? "700" : "500",
                backgroundColor:
                  activeCatalogTab === "all" ? "#047857" : "#FFFFFF",
                color: activeCatalogTab === "all" ? "#FFFFFF" : "#64748B",
                border:
                  activeCatalogTab === "all" ? "none" : "1px solid #E2E8F0",
                cursor: "pointer",
              }}
            >
              Tất cả ({products.length + services.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveCatalogTab("products")}
              style={{
                padding: "5px 12px",
                borderRadius: "20px",
                fontSize: "11px",
                fontWeight: activeCatalogTab === "products" ? "700" : "500",
                backgroundColor:
                  activeCatalogTab === "products" ? "#047857" : "#FFFFFF",
                color: activeCatalogTab === "products" ? "#FFFFFF" : "#64748B",
                border:
                  activeCatalogTab === "products" ? "none" : "1px solid #E2E8F0",
                cursor: "pointer",
              }}
            >
              Sản phẩm ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveCatalogTab("services")}
              style={{
                padding: "5px 12px",
                borderRadius: "20px",
                fontSize: "11px",
                fontWeight: activeCatalogTab === "services" ? "700" : "500",
                backgroundColor:
                  activeCatalogTab === "services" ? "#047857" : "#FFFFFF",
                color: activeCatalogTab === "services" ? "#FFFFFF" : "#64748B",
                border:
                  activeCatalogTab === "services" ? "none" : "1px solid #E2E8F0",
                cursor: "pointer",
              }}
            >
              Dịch vụ ({services.length})
            </button>
          </div>

          {/* Catalog Cards Horizontal Row */}
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              gap: "10px",
              overflowX: "auto",
              paddingBottom: "6px",
              scrollbarWidth: "none",
              WebkitOverflowScrolling: "touch",
            }}
          >
            {(activeCatalogTab === "all" || activeCatalogTab === "products") &&
              products.map((p) => (
                <div
                  key={`p-${p.id}`}
                  style={{
                    flex: "0 0 168px",
                    minWidth: "168px",
                    backgroundColor: "#FFFFFF",
                    borderRadius: "14px",
                    padding: "12px",
                    border: "1px solid #E2E8F0",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "6px",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "9px",
                          fontWeight: "700",
                          backgroundColor: "#EFF6FF",
                          color: "#2563EB",
                          padding: "2px 6px",
                          borderRadius: "4px",
                        }}
                      >
                        SẢN PHẨM
                      </span>
                      <span
                        style={{
                          fontSize: "9px",
                          color: p.stock > 0 ? "#059669" : "#DC2626",
                          fontWeight: "600",
                        }}
                      >
                        {p.stock > 0 ? `Còn ${p.stock}` : "Hết hàng"}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: "12px",
                        fontWeight: "800",
                        color: "#0F172A",
                        lineHeight: "1.3",
                        marginBottom: "4px",
                      }}
                    >
                      {p.name}
                    </div>
                    {p.description && (
                      <div
                        style={{
                          fontSize: "10px",
                          color: "#64748B",
                          lineHeight: "1.3",
                          marginBottom: "8px",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {p.description.trim()}
                      </div>
                    )}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginTop: "6px",
                      paddingTop: "6px",
                      borderTop: "1px dashed #F1F5F9",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "13px",
                        fontWeight: "800",
                        color: "#059669",
                      }}
                    >
                      {new Intl.NumberFormat("vi-VN").format(p.price)}đ
                    </span>
                    <span style={{ fontSize: "10px", color: "#94A3B8" }}>
                      /{p.unit || "món"}
                    </span>
                  </div>
                </div>
              ))}

            {(activeCatalogTab === "all" || activeCatalogTab === "services") &&
              services.map((s) => (
                <div
                  key={`s-${s.id}`}
                  style={{
                    flex: "0 0 168px",
                    minWidth: "168px",
                    backgroundColor: "#FFFFFF",
                    borderRadius: "14px",
                    padding: "12px",
                    border: "1px solid #E2E8F0",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "6px",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "9px",
                          fontWeight: "700",
                          backgroundColor: "#F5F3FF",
                          color: "#7C3AED",
                          padding: "2px 6px",
                          borderRadius: "4px",
                        }}
                      >
                        DỊCH VỤ
                      </span>
                      <span
                        style={{
                          fontSize: "9px",
                          color: "#059669",
                          fontWeight: "600",
                        }}
                      >
                        Sẵn sàng
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: "12px",
                        fontWeight: "800",
                        color: "#0F172A",
                        lineHeight: "1.3",
                        marginBottom: "4px",
                      }}
                    >
                      {s.name}
                    </div>
                    {s.description && (
                      <div
                        style={{
                          fontSize: "10px",
                          color: "#64748B",
                          lineHeight: "1.3",
                          marginBottom: "8px",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {s.description.trim()}
                      </div>
                    )}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginTop: "6px",
                      paddingTop: "6px",
                      borderTop: "1px dashed #F1F5F9",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "13px",
                        fontWeight: "800",
                        color: "#059669",
                      }}
                    >
                      {new Intl.NumberFormat("vi-VN").format(s.price)}đ
                    </span>
                    <span style={{ fontSize: "10px", color: "#94A3B8" }}>
                      /{s.unit || "lượt"}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Footer bản quyền */}
      <div
        style={{
          textAlign: "center",
          padding: "10px 0 20px 0",
          color: "#94A3B8",
          fontSize: "11px",
        }}
      >
        <div>Nhà Thi Đấu Đa Năng - Đại học Huế</div>
        <div style={{ fontSize: "10px", marginTop: "2px" }}>
          Đồng bộ thời gian thực từ cơ sở dữ liệu hệ thống
        </div>
      </div>

      {/* MODAL 1: CHI TIẾT CƠ SỞ & BẢNG GIÁ THAM KHẢO */}
      <Modal
        visible={showDetailModal}
        title="Thông tin cơ sở"
        onClose={() => {
          setShowDetailModal(false);
          setDetailTab("pricing");
        }}
      >
        <Box p={0} style={{ overflow: "visible" }}>
          {venueDetail ? (
            <div>
              {/* Header cơ sở gọn */}
              <div
                style={{
                  backgroundColor: "#F8FAFC",
                  borderRadius: "14px",
                  padding: "12px",
                  border: "1px solid #E2E8F0",
                  marginBottom: "12px",
                }}
              >
                <div style={{ fontSize: "14px", fontWeight: "800", color: "#0F172A", lineHeight: 1.3 }}>
                  {venueDetail.name}
                </div>
                <div style={{ fontSize: "11.5px", color: "#64748B", marginTop: "3px" }}>
                  📍 {venueDetail.address}
                </div>
                {(() => {
                  const op = getOperatingStatus(venueDetail);
                  return (
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        marginTop: "8px",
                        backgroundColor:
                          op.badgeType === "open"
                            ? "#ECFDF5"
                            : op.badgeType === "upcoming"
                            ? "#FFFBEB"
                            : "#FEF2F2",
                        border: `1px solid ${
                          op.badgeType === "open"
                            ? "#A7F3D0"
                            : op.badgeType === "upcoming"
                            ? "#FDE68A"
                            : "#FECACA"
                        }`,
                        borderRadius: "999px",
                        padding: "3px 10px",
                      }}
                    >
                      {op.badgeType === "open" && <span className="live-dot" />}
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: "700",
                          color:
                            op.badgeType === "open"
                              ? "#047857"
                              : op.badgeType === "upcoming"
                              ? "#B45309"
                              : "#DC2626",
                        }}
                      >
                        {op.statusLabel} · {op.text}
                      </span>
                    </div>
                  );
                })()}
              </div>

              {/* Thanh chuyển tab hiện đại */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "4px",
                  backgroundColor: "#F1F5F9",
                  borderRadius: "12px",
                  padding: "3px",
                  marginBottom: "12px",
                }}
              >
                {([
                  { key: "pricing", label: "Bảng giá" },
                  { key: "extras", label: `Dịch vụ (${products.length + services.length})` },
                  { key: "info", label: "Tiện ích" },
                ] as const).map((tab) => {
                  const active = detailTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setDetailTab(tab.key)}
                      style={{
                        padding: "7px 4px",
                        borderRadius: "9px",
                        border: "none",
                        fontSize: "11px",
                        fontWeight: active ? "800" : "600",
                        cursor: "pointer",
                        backgroundColor: active ? "#FFFFFF" : "transparent",
                        color: active ? "#047857" : "#64748B",
                        boxShadow: active ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Nội dung từng tab */}
              {detailTab === "pricing" && (
                <div style={{ marginBottom: "14px", maxHeight: "230px", overflowY: "auto" }}>
                  {venueDetail.pricingRules && venueDetail.pricingRules.length > 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
                      {venueDetail.pricingRules.map((pr: any) => (
                        <div
                          key={pr.id}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            backgroundColor: "#F8FAFC",
                            padding: "10px 12px",
                            borderRadius: "10px",
                            border: "1px solid #E2E8F0",
                          }}
                        >
                          <div>
                            <div style={{ fontSize: "12px", fontWeight: "700", color: "#0F172A" }}>
                              {pr.name}
                            </div>
                            <div style={{ fontSize: "10.5px", color: "#64748B", marginTop: "2px" }}>
                              ⏰ {pr.startTime} - {pr.endTime} · {translateDays(pr.dayOfWeek)}
                            </div>
                          </div>
                          <div style={{ fontSize: "13px", fontWeight: "800", color: "#059669" }}>
                            {new Intl.NumberFormat("vi-VN").format(pr.pricePerHour)}đ/h
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ fontSize: "12px", color: "#64748B", padding: "12px", textAlign: "center" }}>
                      Giá tiêu chuẩn theo khung giờ quy định tại sân.
                    </div>
                  )}
                </div>
              )}

              {detailTab === "extras" && (
                <div style={{ marginBottom: "14px", maxHeight: "230px", overflowY: "auto" }}>
                  {products.length === 0 && services.length === 0 ? (
                    <div style={{ fontSize: "12px", color: "#64748B", padding: "12px", textAlign: "center" }}>
                      Chưa có sản phẩm hay dịch vụ nào.
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      {products.map((p) => (
                        <div
                          key={`vp-${p.id}`}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            backgroundColor: "#F8FAFC",
                            padding: "8px 10px",
                            borderRadius: "9px",
                            border: "1px solid #E2E8F0",
                          }}
                        >
                          <div>
                            <span style={{ fontSize: "12px", fontWeight: "700", color: "#0F172A" }}>
                              {p.name}
                            </span>
                            <span style={{ fontSize: "10px", color: "#64748B", marginLeft: "6px" }}>
                              (Còn {p.stock} {p.unit || ""})
                            </span>
                          </div>
                          <span style={{ fontSize: "12px", fontWeight: "800", color: "#059669" }}>
                            {new Intl.NumberFormat("vi-VN").format(p.price)}đ
                          </span>
                        </div>
                      ))}
                      {services.map((s) => (
                        <div
                          key={`vs-${s.id}`}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            backgroundColor: "#F8FAFC",
                            padding: "8px 10px",
                            borderRadius: "9px",
                            border: "1px solid #E2E8F0",
                          }}
                        >
                          <div>
                            <span style={{ fontSize: "12px", fontWeight: "700", color: "#0F172A" }}>
                              {s.name}
                            </span>
                            <span style={{ fontSize: "10px", color: "#64748B", marginLeft: "6px" }}>
                              ({s.unit || "tiện ích"})
                            </span>
                          </div>
                          <span style={{ fontSize: "12px", fontWeight: "800", color: "#059669" }}>
                            {new Intl.NumberFormat("vi-VN").format(s.price)}đ
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {detailTab === "info" && (
                <div style={{ marginBottom: "14px" }}>
                  <div style={{ marginBottom: "10px" }}>
                    <div style={{ fontSize: "11.5px", fontWeight: "700", color: "#0F172A", marginBottom: "6px" }}>
                      ✨ Tiện ích tại cơ sở
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                      {["🏸 Thảm BWF", "💡 Đèn chống lóa", "🚗 Bãi xe miễn phí", "🥤 Căng tin nước"].map(
                        (amenity) => (
                          <span
                            key={amenity}
                            style={{
                              fontSize: "11px",
                              padding: "4px 9px",
                              borderRadius: "8px",
                              backgroundColor: "#F1F5F9",
                              color: "#334155",
                              fontWeight: "600",
                            }}
                          >
                            {amenity}
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  <div
                    style={{
                      backgroundColor: "#F0FDF4",
                      border: "1px solid #BBF7D0",
                      borderRadius: "10px",
                      padding: "10px 12px",
                    }}
                  >
                    <div style={{ fontSize: "11px", fontWeight: "700", color: "#166534", marginBottom: "4px" }}>
                      📌 Quy định khi nhận sân
                    </div>
                    <div style={{ fontSize: "11px", color: "#166534", lineHeight: "1.45" }}>
                      • Có mặt trước giờ chơi 10 phút để nhận sân.<br />
                      • Mang giày thể thao chuyên dụng không để lại vệt thảm.<br />
                      • Xuất trình thẻ sinh viên HUE nếu áp dụng giảm giá 20%.
                    </div>
                  </div>
                </div>
              )}

              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  onClick={() => setShowDetailModal(false)}
                  style={{
                    flex: 1,
                    padding: "11px 0",
                    borderRadius: "12px",
                    backgroundColor: "#F1F5F9",
                    border: "1px solid #CBD5E1",
                    color: "#475569",
                    fontSize: "13px",
                    fontWeight: "700",
                    cursor: "pointer",
                  }}
                >
                  Đóng
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDetailModal(false);
                    handleBookClick(venueDetail);
                  }}
                  style={{
                    flex: 1.6,
                    padding: "11px 0",
                    borderRadius: "12px",
                    background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                    color: "#FFFFFF",
                    fontSize: "13px",
                    fontWeight: "800",
                    border: "none",
                    cursor: "pointer",
                    boxShadow: "0 2px 8px rgba(5,150,105,0.3)",
                  }}
                >
                  Đặt sân tại đây ›
                </button>
              </div>
            </div>
          ) : (
            <div
              style={{
                textAlign: "center",
                padding: "20px",
                color: "#64748B",
              }}
            >
              Đang tải thông tin chi tiết...
            </div>
          )}
        </Box>
      </Modal>

      {/* MODAL 2: SHEET ĐẶT SÂN HIỆN ĐẠI (BOOKING MODAL) */}
      <Modal
        visible={showBookingModal}
        title="Đặt lịch thi đấu"
        onClose={() => {
          setShowBookingModal(false);
          setShowBookingExtras(false);
        }}
      >
        <Box p={0} style={{ overflow: "visible" }}>
          {/* Cơ sở đã chọn */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "8px",
              backgroundColor: "#F0FDF4",
              border: "1px solid #BBF7D0",
              borderRadius: "12px",
              padding: "9px 12px",
              marginBottom: "12px",
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: "10px", color: "#047857", fontWeight: "700" }}>
                CƠ SỞ THI ĐẤU
              </div>
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: "800",
                  color: "#064E3B",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {selectedVenue?.name}
              </div>
            </div>
            {selectedVenue && (() => {
              const op = getOperatingStatus(selectedVenue);
              return (
                <span
                  style={{
                    fontSize: "10.5px",
                    fontWeight: "700",
                    color: op.badgeType === "open" ? "#047857" : "#B45309",
                    backgroundColor: op.badgeType === "open" ? "#DCFCE7" : "#FEF3C7",
                    padding: "3px 8px",
                    borderRadius: "999px",
                    flexShrink: 0,
                  }}
                >
                  {op.text}
                </span>
              );
            })()}
          </div>

          {/* 1. Chọn sân dạng chip gọn */}
          <div style={{ marginBottom: "12px" }}>
            <div style={{ fontSize: "11.5px", fontWeight: "800", color: "#0F172A", marginBottom: "6px" }}>
              1. Chọn sân
            </div>
            {courts.length === 0 ? (
              <div
                style={{
                  fontSize: "12px",
                  color: "#64748B",
                  padding: "8px 10px",
                  backgroundColor: "#F8FAFC",
                  borderRadius: "10px",
                }}
              >
                Đang tải danh sách sân...
              </div>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {courts.map((c) => {
                  const isSelected = selectedCourt === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedCourt(c.id)}
                      style={{
                        padding: "7px 12px",
                        borderRadius: "10px",
                        border: isSelected ? "1.5px solid #059669" : "1px solid #E2E8F0",
                        backgroundColor: isSelected ? "#059669" : "#F8FAFC",
                        color: isSelected ? "#FFFFFF" : "#1E293B",
                        fontSize: "12px",
                        fontWeight: "700",
                        cursor: "pointer",
                      }}
                    >
                      🏸 {c.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. Ngày & Giờ */}
          <div style={{ marginBottom: "12px" }}>
            <div style={{ fontSize: "11.5px", fontWeight: "800", color: "#0F172A", marginBottom: "6px" }}>
              2. Ngày & Thời gian
            </div>

            <div
              style={{
                display: "flex",
                gap: "6px",
                overflowX: "auto",
                paddingBottom: "6px",
                marginBottom: "8px",
                scrollbarWidth: "none",
              }}
            >
              {Array.from({ length: 14 }, (_, idx) => {
                const now = new Date();
                const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + idx);
                const val = getLocalDate(d);
                const dayNames = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
                const dayLabel = idx === 0 ? "Hôm nay" : idx === 1 ? "Ngày mai" : dayNames[d.getDay()];
                const dateLabel = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
                const active = bookingDate === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setBookingDate(val)}
                    style={{
                      flexShrink: 0,
                      minWidth: "60px",
                      padding: "6px 8px",
                      borderRadius: "10px",
                      border: active ? "1.5px solid #059669" : "1px solid #E2E8F0",
                      backgroundColor: active ? "#ECFDF5" : "#F8FAFC",
                      color: active ? "#047857" : "#475569",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      cursor: "pointer",
                    }}
                  >
                    <span style={{ fontSize: "10px", fontWeight: "700" }}>{dayLabel}</span>
                    <span style={{ fontSize: "11px", fontWeight: "800" }}>{dateLabel}</span>
                  </button>
                );
              })}
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "8px",
                marginBottom: "8px",
              }}
            >
              <div>
                <span
                  style={{
                    fontSize: "11px",
                    color: "#64748B",
                    fontWeight: "600",
                    display: "block",
                    marginBottom: "4px",
                  }}
                >
                  Giờ bắt đầu:
                </span>
                <input
                  type="time"
                  className="modern-input"
                  value={bookingTime}
                  step="1800"
                  onChange={(e) => setBookingTime(e.target.value)}
                />
              </div>

              <div>
                <span
                  style={{
                    fontSize: "11px",
                    color: "#64748B",
                    fontWeight: "600",
                    display: "block",
                    marginBottom: "4px",
                  }}
                >
                  Giờ kết thúc:
                </span>
                <input
                  type="time"
                  className="modern-input"
                  value={endTime}
                  step="1800"
                  onChange={(e) => setEndTime(e.target.value)}
                />
              </div>
            </div>

            {/* Chọn nhanh thời lượng */}
            <div style={{ display: "flex", gap: "6px" }}>
              <button
                type="button"
                onClick={() => handleQuickDuration(60)}
                style={{
                  flex: 1,
                  padding: "5px 0",
                  fontSize: "11px",
                  fontWeight: "600",
                  borderRadius: "8px",
                  backgroundColor: "#F1F5F9",
                  border: "1px solid #E2E8F0",
                  color: "#334155",
                  cursor: "pointer",
                }}
              >
                +1 giờ
              </button>
              <button
                type="button"
                onClick={() => handleQuickDuration(90)}
                style={{
                  flex: 1,
                  padding: "5px 0",
                  fontSize: "11px",
                  fontWeight: "600",
                  borderRadius: "8px",
                  backgroundColor: "#F1F5F9",
                  border: "1px solid #E2E8F0",
                  color: "#334155",
                  cursor: "pointer",
                }}
              >
                +1.5 giờ
              </button>
              <button
                type="button"
                onClick={() => handleQuickDuration(120)}
                style={{
                  flex: 1,
                  padding: "5px 0",
                  fontSize: "11px",
                  fontWeight: "600",
                  borderRadius: "8px",
                  backgroundColor: "#F1F5F9",
                  border: "1px solid #E2E8F0",
                  color: "#334155",
                  cursor: "pointer",
                }}
              >
                +2 giờ
              </button>
            </div>
          </div>

          {/* 3. Thông tin người đặt */}
          <div style={{ marginBottom: "12px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "6px",
              }}
            >
              <span style={{ fontSize: "11.5px", fontWeight: "800", color: "#0F172A" }}>
                3. Người đặt sân
              </span>
              {currentUser && (
                <span style={{ fontSize: "10px", color: "#059669", fontWeight: "700" }}>
                  ✓ Tài khoản thành viên
                </span>
              )}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
              <input
                type="text"
                className="modern-input"
                placeholder="Họ và tên..."
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <input
                type="tel"
                className="modern-input"
                placeholder="SĐT Zalo..."
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>
          </div>

          {/* 4. Hình thức thanh toán */}
          <div style={{ marginBottom: "12px" }}>
            <div style={{ fontSize: "11.5px", fontWeight: "800", color: "#0F172A", marginBottom: "6px" }}>
              4. Thanh toán
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "8px",
              }}
            >
              <button
                type="button"
                onClick={() => setPaymentMethod("DEPOSIT_TRANSFER")}
                style={{
                  padding: "9px 10px",
                  borderRadius: "10px",
                  border: paymentMethod === "DEPOSIT_TRANSFER" ? "1.5px solid #059669" : "1px solid #E2E8F0",
                  backgroundColor: paymentMethod === "DEPOSIT_TRANSFER" ? "#ECFDF5" : "#FFFFFF",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <div
                  style={{
                    fontSize: "11.5px",
                    fontWeight: "800",
                    color: paymentMethod === "DEPOSIT_TRANSFER" ? "#047857" : "#1E293B",
                  }}
                >
                  🏦 VietQR
                </div>
                <div style={{ fontSize: "10px", color: "#64748B", marginTop: "1px" }}>
                  Quét mã giữ chỗ 30p
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("VNPAY")}
                style={{
                  padding: "9px 10px",
                  borderRadius: "10px",
                  border: paymentMethod === "VNPAY" ? "1.5px solid #059669" : "1px solid #E2E8F0",
                  backgroundColor: paymentMethod === "VNPAY" ? "#ECFDF5" : "#FFFFFF",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <div
                  style={{
                    fontSize: "11.5px",
                    fontWeight: "800",
                    color: paymentMethod === "VNPAY" ? "#047857" : "#1E293B",
                  }}
                >
                  💳 VNPAY
                </div>
                <div style={{ fontSize: "10px", color: "#64748B", marginTop: "1px" }}>
                  Ngân hàng / Ví VNPAY
                </div>
              </button>
            </div>
          </div>

          {/* 5. Nước uống & Dịch vụ đi kèm (Thu gọn mặc định cho popup gọn) */}
          {(products.length > 0 || services.length > 0) && (
            <div style={{ marginBottom: "14px" }}>
              <button
                type="button"
                onClick={() => setShowBookingExtras((v) => !v)}
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "9px 12px",
                  borderRadius: "10px",
                  border: "1px solid #E2E8F0",
                  backgroundColor: "#F8FAFC",
                  cursor: "pointer",
                }}
              >
                <span style={{ fontSize: "11.5px", fontWeight: "700", color: "#334155" }}>
                  🛍️ Thêm nước uống & dịch vụ (tùy chọn)
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  {calculateItemsTotal() > 0 && (
                    <span
                      style={{
                        fontSize: "10.5px",
                        fontWeight: "800",
                        color: "#059669",
                        backgroundColor: "#DCFCE7",
                        padding: "2px 7px",
                        borderRadius: "999px",
                      }}
                    >
                      +{new Intl.NumberFormat("vi-VN").format(calculateItemsTotal())}đ
                    </span>
                  )}
                  <span style={{ fontSize: "12px", color: "#64748B", fontWeight: "700" }}>
                    {showBookingExtras ? "▲" : "▼"}
                  </span>
                </span>
              </button>

              {showBookingExtras && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                  maxHeight: "140px",
                  overflowY: "auto",
                  padding: "6px 2px 2px",
                }}
              >
                {products.map((p) => {
                  const qty = selectedItems[`product:${p.id}`] || 0;
                  return (
                    <div
                      key={`bp-${p.id}`}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "8px 10px",
                        borderRadius: "10px",
                        border:
                          qty > 0 ? "1.5px solid #059669" : "1px solid #E2E8F0",
                        backgroundColor: qty > 0 ? "#F0FDF4" : "#FFFFFF",
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: "12px",
                            fontWeight: "700",
                            color: "#0F172A",
                          }}
                        >
                          {p.name}
                        </div>
                        <div
                          style={{
                            fontSize: "10px",
                            color: "#059669",
                            fontWeight: "700",
                          }}
                        >
                          {new Intl.NumberFormat("vi-VN").format(p.price)}đ /{" "}
                          {p.unit || "món"}
                        </div>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            handleItemQtyChange("product", p.id, -1)
                          }
                          disabled={qty === 0}
                          style={{
                            width: "26px",
                            height: "26px",
                            borderRadius: "6px",
                            border: "1px solid #CBD5E1",
                            backgroundColor: qty === 0 ? "#F1F5F9" : "#FFFFFF",
                            color: qty === 0 ? "#94A3B8" : "#0F172A",
                            fontWeight: "bold",
                            cursor: qty === 0 ? "not-allowed" : "pointer",
                          }}
                        >
                          -
                        </button>
                        <span
                          style={{
                            fontSize: "12px",
                            fontWeight: "700",
                            minWidth: "16px",
                            textAlign: "center",
                          }}
                        >
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleItemQtyChange(
                              "product",
                              p.id,
                              1,
                              p.stock
                            )
                          }
                          style={{
                            width: "26px",
                            height: "26px",
                            borderRadius: "6px",
                            border: "none",
                            backgroundColor: "#059669",
                            color: "#FFFFFF",
                            fontWeight: "bold",
                            cursor: "pointer",
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}

                {services.map((s) => {
                  const qty = selectedItems[`service:${s.id}`] || 0;
                  return (
                    <div
                      key={`bs-${s.id}`}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "8px 10px",
                        borderRadius: "10px",
                        border:
                          qty > 0 ? "1.5px solid #059669" : "1px solid #E2E8F0",
                        backgroundColor: qty > 0 ? "#F0FDF4" : "#FFFFFF",
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: "12px",
                            fontWeight: "700",
                            color: "#0F172A",
                          }}
                        >
                          {s.name}
                        </div>
                        <div
                          style={{
                            fontSize: "10px",
                            color: "#059669",
                            fontWeight: "700",
                          }}
                        >
                          {new Intl.NumberFormat("vi-VN").format(s.price)}đ /{" "}
                          {s.unit || "lượt"}
                        </div>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            handleItemQtyChange("service", s.id, -1)
                          }
                          disabled={qty === 0}
                          style={{
                            width: "26px",
                            height: "26px",
                            borderRadius: "6px",
                            border: "1px solid #CBD5E1",
                            backgroundColor: qty === 0 ? "#F1F5F9" : "#FFFFFF",
                            color: qty === 0 ? "#94A3B8" : "#0F172A",
                            fontWeight: "bold",
                            cursor: qty === 0 ? "not-allowed" : "pointer",
                          }}
                        >
                          -
                        </button>
                        <span
                          style={{
                            fontSize: "12px",
                            fontWeight: "700",
                            minWidth: "16px",
                            textAlign: "center",
                          }}
                        >
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleItemQtyChange("service", s.id, 1)
                          }
                          style={{
                            width: "26px",
                            height: "26px",
                            borderRadius: "6px",
                            border: "none",
                            backgroundColor: "#059669",
                            color: "#FFFFFF",
                            fontWeight: "bold",
                            cursor: "pointer",
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              )}
            </div>
          )}

          {/* Nút hành động */}
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="button"
              onClick={() => setShowBookingModal(false)}
              style={{
                flex: 1,
                padding: "12px 0",
                borderRadius: "12px",
                backgroundColor: "#F1F5F9",
                border: "1px solid #CBD5E1",
                color: "#475569",
                fontSize: "13px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={submitBooking}
              style={{
                flex: 1.5,
                padding: "12px 0",
                borderRadius: "12px",
                background:
                  "linear-gradient(135deg, #059669 0%, #047857 100%)",
                border: "none",
                color: "#FFFFFF",
                fontSize: "13px",
                fontWeight: "800",
                cursor: "pointer",
                boxShadow: "0 2px 8px rgba(5,150,105,0.3)",
              }}
            >
              Xác nhận Đặt sân
            </button>
          </div>
        </Box>
      </Modal>

      {/* MODAL 3: THANH TOÁN CHUYỂN KHOẢN VIETQR (GIỐNG NHƯ WEB) */}
      <Modal
        visible={showTransferModal}
        title="Chuyển khoản để giữ sân"
        onClose={() => setShowTransferModal(false)}
      >
        <Box p={0} style={{ overflow: "visible" }}>
          {transferDetails && selectedVenue && (
            <div>
              <div style={{ textAlign: "center", marginBottom: "12px" }}>
                <div
                  style={{
                    fontSize: "14px",
                    fontWeight: "800",
                    color: "#0F172A",
                  }}
                >
                  {selectedVenue.name} · {transferDetails.courtName}
                </div>
                <div
                  style={{
                    fontSize: "11px",
                    color: "#64748B",
                    marginTop: "2px",
                  }}
                >
                  📅 {new Date(transferDetails.date).toLocaleDateString("vi-VN")}{" "}
                  · ⏰ {transferDetails.startTime} - {transferDetails.endTime}
                </div>
              </div>

              {/* Ảnh mã QR VietQR tự động điền số tiền và nội dung */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  padding: "10px",
                  backgroundColor: "#FFFFFF",
                  borderRadius: "16px",
                  border: "1px solid #E2E8F0",
                  marginBottom: "12px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                }}
              >
                <img
                  src={`https://img.vietqr.io/image/${encodeURIComponent(
                    selectedVenue.bankCode || "VIETCOMBANK"
                  )}-${encodeURIComponent(
                    selectedVenue.bankAccountNumber || ""
                  )}-compact2.png?amount=${Math.round(
                    transferDetails.amount
                  )}&addInfo=${encodeURIComponent(
                    transferDetails.reference
                  )}&accountName=${encodeURIComponent(
                    selectedVenue.bankAccountName || ""
                  )}`}
                  alt="Mã QR chuyển khoản VietQR"
                  style={{
                    width: "200px",
                    height: "200px",
                    objectFit: "contain",
                    display: "block",
                  }}
                />
              </div>

              {/* Thông tin tài khoản chi tiết */}
              <div
                style={{
                  backgroundColor: "#F0FDF4",
                  border: "1px solid #BBF7D0",
                  borderRadius: "14px",
                  padding: "12px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                  marginBottom: "12px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "12px",
                  }}
                >
                  <span style={{ color: "#166534", fontWeight: "600" }}>
                    Ngân hàng:
                  </span>
                  <span style={{ fontWeight: "800", color: "#0F172A" }}>
                    {selectedVenue.bankCode}
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "12px",
                  }}
                >
                  <span style={{ color: "#166534", fontWeight: "600" }}>
                    Số tài khoản:
                  </span>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <span
                      style={{
                        fontWeight: "800",
                        color: "#0F172A",
                        letterSpacing: "0.5px",
                      }}
                    >
                      {selectedVenue.bankAccountNumber}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          selectedVenue.bankAccountNumber,
                          "số tài khoản"
                        )
                      }
                      style={{
                        padding: "2px 6px",
                        fontSize: "10px",
                        fontWeight: "700",
                        backgroundColor: "#DCFCE7",
                        color: "#15803D",
                        border: "1px solid #86EFAC",
                        borderRadius: "6px",
                        cursor: "pointer",
                      }}
                    >
                      Copy
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "12px",
                  }}
                >
                  <span style={{ color: "#166534", fontWeight: "600" }}>
                    Chủ tài khoản:
                  </span>
                  <span style={{ fontWeight: "800", color: "#0F172A" }}>
                    {selectedVenue.bankAccountName}
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "12px",
                  }}
                >
                  <span style={{ color: "#166534", fontWeight: "600" }}>
                    Số tiền:
                  </span>
                  <span
                    style={{
                      fontWeight: "900",
                      color: "#059669",
                      fontSize: "14px",
                    }}
                  >
                    {new Intl.NumberFormat("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    }).format(transferDetails.amount)}
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "12px",
                    backgroundColor: "#DCFCE7",
                    padding: "6px 8px",
                    borderRadius: "8px",
                    marginTop: "2px",
                  }}
                >
                  <span style={{ color: "#166534", fontWeight: "700" }}>
                    Nội dung CK:
                  </span>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <span style={{ fontWeight: "900", color: "#0F172A" }}>
                      {transferDetails.reference}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          transferDetails.reference,
                          "nội dung chuyển khoản"
                        )
                      }
                      style={{
                        padding: "2px 6px",
                        fontSize: "10px",
                        fontWeight: "700",
                        backgroundColor: "#059669",
                        color: "#FFFFFF",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                      }}
                    >
                      Copy
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "11px",
                    marginTop: "2px",
                  }}
                >
                  <span style={{ color: "#64748B" }}>Hạn thanh toán:</span>
                  <span style={{ color: "#DC2626", fontWeight: "700" }}>
                    30 phút (Hết hạn lúc{" "}
                    {new Date(transferDetails.expiresAt).toLocaleTimeString(
                      "vi-VN",
                      { hour: "2-digit", minute: "2-digit" }
                    )}
                    )
                  </span>
                </div>
              </div>

              <div
                style={{
                  fontSize: "11px",
                  color: "#64748B",
                  lineHeight: "1.4",
                  marginBottom: "12px",
                  textAlign: "center",
                }}
              >
                💡 Quét mã QR bằng App ngân hàng bất kỳ. Mã đã tự động điền sẵn số tiền và nội dung. Sân sẽ được giữ và xác nhận sau khi nhận được chuyển khoản.
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowTransferModal(false);
                  navigate("/history");
                }}
                style={{
                  width: "100%",
                  padding: "12px 0",
                  borderRadius: "12px",
                  background:
                    "linear-gradient(135deg, #059669 0%, #047857 100%)",
                  color: "#FFFFFF",
                  fontSize: "13px",
                  fontWeight: "800",
                  border: "none",
                  cursor: "pointer",
                  boxShadow: "0 2px 8px rgba(5,150,105,0.3)",
                }}
              >
                Tôi đã chuyển khoản xong · Xem lịch sử
              </button>
            </div>
          )}
        </Box>
      </Modal>

      {/* MODAL 4: TÀI KHOẢN THÀNH VIÊN ZALO */}
      <Modal
        visible={showAuthModal}
        title={
          currentUser
            ? "Tài khoản thành viên"
            : needsPhoneFallback
            ? "Liên kết số điện thoại Zalo"
            : "Tài khoản"
        }
        onClose={() => {
          setShowAuthModal(false);
          setNeedsPhoneFallback(false);
        }}
      >
        <Box p={0} style={{ overflow: "visible" }}>
          {currentUser ? (
            <div>
              <div
                style={{
                  backgroundColor: "#F8FAFC",
                  borderRadius: "16px",
                  padding: "16px",
                  border: "1px solid #E2E8F0",
                  marginBottom: "14px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                  {currentUser.avatar ? (
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      style={{
                        width: "48px",
                        height: "48px",
                        borderRadius: "50%",
                        objectFit: "cover",
                        border: "2px solid #0068FF",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "48px",
                        height: "48px",
                        borderRadius: "50%",
                        background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                        color: "#FFFFFF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "18px",
                        fontWeight: "800",
                      }}
                    >
                      {(currentUser.name || "U").trim().charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: "15px", fontWeight: "800", color: "#0F172A" }}>
                      {currentUser.name}
                    </div>
                    <div style={{ fontSize: "12px", color: "#64748B", marginTop: "2px" }}>
                      📱 {currentUser.phone}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    backgroundColor: "#FFFFFF",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    border: "1px solid #E2E8F0",
                    marginBottom: "8px",
                  }}
                >
                  <span style={{ fontSize: "12px", color: "#64748B" }}>Ưu đãi Sinh viên HUE:</span>
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: "700",
                      color: currentUser.isVerifiedHue ? "#047857" : "#D97706",
                      backgroundColor: currentUser.isVerifiedHue ? "#DCFCE7" : "#FEF3C7",
                      padding: "2px 8px",
                      borderRadius: "6px",
                    }}
                  >
                    {currentUser.isVerifiedHue ? "🎓 Đã xác thực (-20%)" : "Chưa xác thực"}
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    backgroundColor: "#FFFFFF",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    border: "1px solid #E2E8F0",
                  }}
                >
                  <span style={{ fontSize: "12px", color: "#64748B" }}>Điểm tích lũy:</span>
                  <span style={{ fontSize: "13px", fontWeight: "800", color: "#059669" }}>
                    {currentUser.points || 0} điểm
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowAuthModal(false);
                    navigate("/history");
                  }}
                  style={{
                    flex: 1,
                    padding: "12px 0",
                    borderRadius: "12px",
                    backgroundColor: "#ECFDF5",
                    border: "1px solid #A7F3D0",
                    color: "#047857",
                    fontSize: "13px",
                    fontWeight: "700",
                    cursor: "pointer",
                  }}
                >
                  Lịch đặt sân
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleLogout();
                    setShowAuthModal(false);
                  }}
                  style={{
                    flex: 1,
                    padding: "12px 0",
                    borderRadius: "12px",
                    backgroundColor: "#FEF2F2",
                    border: "1px solid #FECACA",
                    color: "#DC2626",
                    fontSize: "13px",
                    fontWeight: "700",
                    cursor: "pointer",
                  }}
                >
                  Đăng xuất
                </button>
              </div>
            </div>
          ) : needsPhoneFallback ? (
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  backgroundColor: "#EFF6FF",
                  border: "1px solid #BFDBFE",
                  borderRadius: "14px",
                  padding: "12px",
                  marginBottom: "14px",
                }}
              >
                {zaloProfile?.avatar ? (
                  <img
                    src={zaloProfile.avatar}
                    alt={zaloProfile.name || "Zalo"}
                    style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover" }}
                  />
                ) : (
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "50%",
                      backgroundColor: "#0068FF",
                      color: "#FFFFFF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: "900",
                      fontSize: "16px",
                    }}
                  >
                    Z
                  </div>
                )}
                <div style={{ fontSize: "12px", color: "#1E3A8A", lineHeight: 1.4 }}>
                  <div style={{ fontWeight: "800" }}>
                    {zaloProfile?.name ? `Xin chào ${zaloProfile.name}` : "Xác nhận SĐT thành viên"}
                  </div>
                  <div>Nhập SĐT liên kết Zalo để hoàn tất đăng ký thành viên bằng tên Zalo này.</div>
                </div>
              </div>

              {!zaloProfile?.name && (
                <div style={{ marginBottom: "10px" }}>
                  <input
                    type="text"
                    placeholder="Tên hiển thị của bạn"
                    className="modern-input"
                    value={zaloQuickName}
                    onChange={(e) => setZaloQuickName(e.target.value)}
                  />
                </div>
              )}

              <div style={{ marginBottom: "14px" }}>
                <input
                  type="tel"
                  placeholder="Số điện thoại liên kết Zalo (VD: 0912345678)"
                  className="modern-input"
                  value={zaloQuickPhone}
                  onChange={(e) => setZaloQuickPhone(e.target.value)}
                />
              </div>

              <button
                type="button"
                onClick={handleZaloPhoneSubmit}
                disabled={authLoading}
                style={{
                  width: "100%",
                  padding: "12px 0",
                  borderRadius: "12px",
                  backgroundColor: "#0068FF",
                  color: "#FFFFFF",
                  fontSize: "14px",
                  fontWeight: "800",
                  border: "none",
                  cursor: authLoading ? "not-allowed" : "pointer",
                  marginBottom: "8px",
                }}
              >
                {authLoading ? "Đang xác nhận..." : "Cho phép & Tiếp tục"}
              </button>

              <button
                type="button"
                onClick={() => setNeedsPhoneFallback(false)}
                style={{
                  width: "100%",
                  padding: "8px 0",
                  background: "transparent",
                  border: "none",
                  color: "#64748B",
                  fontSize: "12px",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                ← Quay lại
              </button>
            </div>
          ) : (
            <div>
              {/* Header Guest + Card Đăng ký thành viên giống chuẩn Zalo Mini App */}
              <div
                style={{
                  borderRadius: "18px",
                  background: "linear-gradient(135deg, #065F46 0%, #047857 100%)",
                  padding: "14px",
                  color: "#FFFFFF",
                  marginBottom: "12px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "50%",
                      backgroundColor: "rgba(255,255,255,0.2)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "18px",
                    }}
                  >
                    👤
                  </div>
                  <div>
                    <div style={{ fontSize: "11px", opacity: 0.85 }}>Xin chào,</div>
                    <div style={{ fontSize: "16px", fontWeight: "800" }}>Guest</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleZaloQuickLogin}
                  disabled={authLoading}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    backgroundColor: "rgba(255,255,255,0.96)",
                    color: "#0F172A",
                    border: "none",
                    borderRadius: "14px",
                    padding: "11px 12px",
                    cursor: authLoading ? "not-allowed" : "pointer",
                    textAlign: "left",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
                  }}
                >
                  <div
                    style={{
                      width: "34px",
                      height: "34px",
                      borderRadius: "50%",
                      backgroundColor: "#0068FF",
                      color: "#FFFFFF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: "900",
                      fontSize: "15px",
                      flexShrink: 0,
                    }}
                  >
                    Z
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "13px", fontWeight: "800", color: "#0F172A" }}>
                      {authLoading ? "Đang xin quyền Zalo..." : "Đăng ký thành viên"}
                    </div>
                    <div style={{ fontSize: "11px", color: "#64748B", marginTop: "1px" }}>
                      Tích điểm đổi thưởng, mở rộng tiện ích
                    </div>
                  </div>
                  <span style={{ fontSize: "16px", color: "#64748B", fontWeight: "700" }}>›</span>
                </button>
              </div>

              {/* Danh sách tiện ích thành viên */}
              <div
                style={{
                  borderRadius: "14px",
                  border: "1px solid #E2E8F0",
                  backgroundColor: "#FFFFFF",
                  overflow: "hidden",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowAuthModal(false);
                    navigate("/history");
                  }}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 14px",
                    backgroundColor: "#FFFFFF",
                    border: "none",
                    borderBottom: "1px solid #F1F5F9",
                    cursor: "pointer",
                    fontSize: "13px",
                    color: "#1E293B",
                    fontWeight: "600",
                  }}
                >
                  <span>📅 Lịch đặt sân</span>
                  <span style={{ fontSize: "11px", color: "#64748B" }}>Xem tất cả ›</span>
                </button>
                <button
                  type="button"
                  onClick={handleZaloQuickLogin}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 14px",
                    backgroundColor: "#FFFFFF",
                    border: "none",
                    borderBottom: "1px solid #F1F5F9",
                    cursor: "pointer",
                    fontSize: "13px",
                    color: "#1E293B",
                    fontWeight: "600",
                  }}
                >
                  <span>🏆 Lịch sử tích điểm</span>
                  <span style={{ fontSize: "14px", color: "#64748B" }}>›</span>
                </button>
                <button
                  type="button"
                  onClick={handleZaloQuickLogin}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 14px",
                    backgroundColor: "#FFFFFF",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "13px",
                    color: "#1E293B",
                    fontWeight: "600",
                  }}
                >
                  <span>🎓 Ưu đãi Sinh viên HUE (-20%)</span>
                  <span style={{ fontSize: "14px", color: "#64748B" }}>›</span>
                </button>
              </div>
            </div>
          )}
        </Box>
      </Modal>
    </Page>
  );
}
