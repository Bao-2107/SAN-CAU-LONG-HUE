import React, { useEffect, useMemo, useState } from "react";
import { Page, Header, useNavigate, useSnackbar } from "zmp-ui";
import { API_BASE_URL } from "../config/api";

const getLocalDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

type SlotStatus = "AVAILABLE" | "HOLDING" | "BOOKED" | "MAINTENANCE" | "PASSED";
type TimePeriod = "ALL" | "MORNING" | "AFTERNOON" | "EVENING";

const TIME_PERIOD_OPTIONS: Array<{ key: TimePeriod; label: string }> = [
  { key: "ALL", label: "Tất cả" },
  { key: "MORNING", label: "Sáng (<12h)" },
  { key: "AFTERNOON", label: "Chiều (12-18h)" },
  { key: "EVENING", label: "Tối (>=18h)" },
];

const matchesTimePeriod = (time: string, period: TimePeriod) => {
  if (period === "ALL") return true;
  const hour = Number(time.split(":")[0]);
  if (period === "MORNING") return hour < 12;
  if (period === "AFTERNOON") return hour >= 12 && hour < 18;
  return hour >= 18;
};

const DAY_NAMES = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

const buildUpcomingDays = (count: number) => {
  const today = new Date();
  return Array.from({ length: count }, (_, idx) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + idx);
    const value = getLocalDate(d);
    const dayLabel =
      idx === 0 ? "Hôm nay" : idx === 1 ? "Ngày mai" : DAY_NAMES[d.getDay()];
    const dateLabel = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
    return { value, dayLabel, dateLabel };
  });
};

const AvailabilityPage = () => {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const [venues, setVenues] = useState<any[]>([]);
  const [selectedVenue, setSelectedVenue] = useState<string>("");
  const [dayRange, setDayRange] = useState<7 | 14>(14);
  const [timePeriod, setTimePeriod] = useState<TimePeriod>("ALL");
  const [date, setDate] = useState<string>(getLocalDate(new Date()));
  const [availability, setAvailability] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const upcomingDays = useMemo(() => buildUpcomingDays(dayRange), [dayRange]);

  useEffect(() => {
    if (!upcomingDays.some((d) => d.value === date)) {
      setDate(upcomingDays[0].value);
    }
  }, [upcomingDays, date]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/venues`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          const v = data.data.items || data.data || [];
          setVenues(v);
          if (v.length > 0) setSelectedVenue(v[0].id);
        }
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!selectedVenue || !date) return;
    setLoading(true);
    fetch(`${API_BASE_URL}/venues/${selectedVenue}/availability?date=${date}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setAvailability(data.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedVenue, date]);

  const timeSlots = useMemo(() => {
    const venue = venues.find((item) => item.id === selectedVenue);
    const operatingHours = venue?.operatingHours || [];
    const selectedDay = new Date(`${date}T00:00:00`).getDay();
    const hours = operatingHours.length
      ? operatingHours.filter((hour: any) => {
          if (hour.isActive === false) return false;
          try {
            const days = Array.isArray(hour.daysOfWeek)
              ? hour.daysOfWeek
              : JSON.parse(hour.daysOfWeek || "[]");
            return days.includes(selectedDay);
          } catch {
            return false;
          }
        })
      : [{ startTime: venue?.openTime || "06:00", endTime: venue?.closeTime || "23:00" }];
    const slots = new Set<string>();
    for (const hour of hours) {
      const [startHour, startMinute] = hour.startTime.split(":").map(Number);
      const [endHour, endMinute] = hour.endTime.split(":").map(Number);
      const startMinutes = startHour * 60 + startMinute;
      const endMinutes = endHour * 60 + endMinute;
      for (let minutes = Math.ceil(startMinutes / 30) * 30; minutes + 30 <= endMinutes; minutes += 30) {
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        slots.add(`${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`);
      }
    }
    return [...slots].sort();
  }, [venues, selectedVenue, date]);

  const filteredTimeSlots = useMemo(
    () => timeSlots.filter((t) => matchesTimePeriod(t, timePeriod)),
    [timeSlots, timePeriod]
  );

  const getNextHalfHourStr = (time: string) => {
    const [h, m] = time.split(":").map(Number);
    if (m === 0) return `${h.toString().padStart(2, "0")}:30`;
    return `${(h + 1).toString().padStart(2, "0")}:00`;
  };

  const isPassed = (time: string) => {
    const today = getLocalDate(new Date());
    if (date > today) return false;
    if (date < today) return true;

    const now = new Date();
    const currentNum = now.getHours() + now.getMinutes() / 60;
    const [h, m] = time.split(":").map(Number);
    return h + m / 60 < currentNum;
  };

  const getSlotStatus = (courtId: string, time: string): SlotStatus => {
    if (isPassed(time)) return "PASSED";
    if (!availability || !availability.bookings) return "AVAILABLE";

    const [h, m] = time.split(":").map(Number);
    const timeNum = h + m / 60;

    let matchedStatus: SlotStatus = "AVAILABLE";
    for (const b of availability.bookings) {
      if (b.courtId !== courtId) continue;
      const [bh1, bm1] = b.startTime.split(":").map(Number);
      const [bh2, bm2] = b.endTime.split(":").map(Number);
      const startNum = bh1 + bm1 / 60;
      const endNum = bh2 + bm2 / 60;
      if (timeNum >= startNum && timeNum < endNum) {
        if (b.status === "MAINTENANCE" || b.status === "TOURNAMENT") {
          return "MAINTENANCE";
        }
        if (b.slotType === "HOLDING" || b.status === "PENDING") {
          if (matchedStatus !== "BOOKED") matchedStatus = "HOLDING";
        } else {
          matchedStatus = "BOOKED";
        }
      }
    }
    return matchedStatus;
  };

  const slotVisualConfig: Record<
    SlotStatus,
    { bg: string; color: string; border: string; label: string }
  > = {
    AVAILABLE: {
      bg: "#ECFDF5",
      color: "#047857",
      border: "#A7F3D0",
      label: "Còn trống",
    },
    HOLDING: {
      bg: "#FFFBEB",
      color: "#B45309",
      border: "#FCD34D",
      label: "Đang giữ chỗ",
    },
    BOOKED: {
      bg: "#FEF2F2",
      color: "#DC2626",
      border: "#FCA5A5",
      label: "Đã có lịch",
    },
    MAINTENANCE: {
      bg: "#F1F5F9",
      color: "#475569",
      border: "#CBD5E1",
      label: "Bảo trì",
    },
    PASSED: {
      bg: "#F8FAFC",
      color: "#94A3B8",
      border: "#E2E8F0",
      label: "Đã qua",
    },
  };

  return (
    <Page className="page page-with-header" style={{ paddingBottom: "88px" }}>
      <Header
        title="Lịch & Giờ Trống Sân"
        showBackIcon={true}
        onBackClick={() => navigate(-1)}
      />

      {/* Sticky Schedule Dock: Cơ sở + Dải 7/14 ngày + Chú thích ngay sát bảng giờ */}
      <div
        style={{
          position: "sticky",
          top: "0px",
          zIndex: 20,
          backgroundColor: "rgba(255, 255, 255, 0.96)",
          backdropFilter: "blur(12px)",
          borderRadius: "18px",
          padding: "12px",
          marginBottom: "12px",
          boxShadow: "0 8px 24px -12px rgba(15, 23, 42, 0.18)",
          border: "1px solid #E2E8F0",
        }}
      >
        {/* Hàng 1: Chọn cơ sở & Chuyển 7/14 ngày */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "10px",
          }}
        >
          <select
            className="modern-select"
            aria-label="Chọn cơ sở"
            value={selectedVenue}
            onChange={(e) => setSelectedVenue(e.target.value)}
            style={{
              flex: 1,
              minWidth: 0,
              fontSize: "13px",
              fontWeight: "700",
              padding: "8px 10px",
              borderRadius: "12px",
            }}
          >
            {venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>

          <div
            style={{
              display: "inline-flex",
              backgroundColor: "#F1F5F9",
              borderRadius: "10px",
              padding: "2px",
              flexShrink: 0,
            }}
          >
            {([7, 14] as const).map((range) => {
              const active = dayRange === range;
              return (
                <button
                  key={range}
                  type="button"
                  onClick={() => setDayRange(range)}
                  style={{
                    padding: "6px 9px",
                    fontSize: "11px",
                    fontWeight: "700",
                    borderRadius: "8px",
                    border: "none",
                    cursor: "pointer",
                    backgroundColor: active ? "#059669" : "transparent",
                    color: active ? "#FFFFFF" : "#64748B",
                    transition: "all 0.15s ease",
                  }}
                >
                  {range} ngày
                </button>
              );
            })}
          </div>
        </div>

        {/* Hàng 2: Dải ngày cuộn ngang (7 hoặc 14 ngày tới) */}
        <div
          style={{
            display: "flex",
            gap: "6px",
            overflowX: "auto",
            paddingBottom: "4px",
            scrollbarWidth: "none",
          }}
        >
          {upcomingDays.map((item) => {
            const isSelected = item.value === date;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setDate(item.value)}
                style={{
                  flexShrink: 0,
                  minWidth: "66px",
                  padding: "7px 10px",
                  borderRadius: "12px",
                  border: isSelected ? "1.5px solid #059669" : "1px solid #E2E8F0",
                  background: isSelected
                    ? "linear-gradient(135deg, #059669 0%, #047857 100%)"
                    : "#F8FAFC",
                  color: isSelected ? "#FFFFFF" : "#334155",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  cursor: "pointer",
                  boxShadow: isSelected ? "0 4px 10px -2px rgba(5, 150, 105, 0.35)" : "none",
                }}
              >
                <span
                  style={{
                    fontSize: "10px",
                    fontWeight: "700",
                    opacity: isSelected ? 0.9 : 0.7,
                  }}
                >
                  {item.dayLabel}
                </span>
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: "800",
                    marginTop: "1px",
                  }}
                >
                  {item.dateLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Hàng 3: Chia buổi Tất cả / Sáng / Chiều / Tối */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "6px",
            marginTop: "8px",
          }}
        >
          {TIME_PERIOD_OPTIONS.map((opt) => {
            const active = timePeriod === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setTimePeriod(opt.key)}
                style={{
                  padding: "6px 4px",
                  borderRadius: "9px",
                  border: active ? "1px solid #059669" : "1px solid #E2E8F0",
                  backgroundColor: active ? "#ECFDF5" : "#F8FAFC",
                  color: active ? "#047857" : "#475569",
                  fontSize: "10.5px",
                  fontWeight: active ? "800" : "600",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Hàng 4: Chú thích 4 trạng thái ngay trên bảng giờ */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "4px",
            marginTop: "10px",
            paddingTop: "8px",
            borderTop: "1px solid #F1F5F9",
          }}
        >
          {(["AVAILABLE", "HOLDING", "BOOKED", "PASSED"] as SlotStatus[]).map((statusKey) => {
            const cfg = slotVisualConfig[statusKey];
            return (
              <div
                key={statusKey}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "4px",
                }}
              >
                <span
                  style={{
                    width: "9px",
                    height: "9px",
                    borderRadius: "3px",
                    backgroundColor: cfg.bg,
                    border: `1.5px solid ${cfg.border}`,
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontSize: "10px",
                    color: cfg.color,
                    fontWeight: "700",
                    whiteSpace: "nowrap",
                  }}
                >
                  {cfg.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Kết quả khung giờ ngay bên dưới */}
      {loading ? (
        <div
          style={{
            padding: "36px 20px",
            textAlign: "center",
            backgroundColor: "#FFFFFF",
            borderRadius: "18px",
            color: "#64748B",
            fontSize: "13px",
            border: "1px solid #E2E8F0",
          }}
        >
          Đang tải trạng thái sân theo thời gian thực...
        </div>
      ) : availability && availability.courts ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {availability.courts.map((court: any) => {
            const availableCount = filteredTimeSlots.filter(
              (t) => getSlotStatus(court.id, t) === "AVAILABLE"
            ).length;

            return (
              <div
                key={court.id}
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: "18px",
                  padding: "14px",
                  boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
                  border: "1px solid #E2E8F0",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "10px",
                    paddingBottom: "8px",
                    borderBottom: "1px solid #F1F5F9",
                    gap: "8px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "14px",
                      fontWeight: "800",
                      color: "#0F172A",
                    }}
                  >
                    🏸 {court.name}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <span
                      style={{
                        fontSize: "10px",
                        color: availableCount > 0 ? "#047857" : "#DC2626",
                        backgroundColor: availableCount > 0 ? "#ECFDF5" : "#FEF2F2",
                        padding: "3px 8px",
                        borderRadius: "999px",
                        fontWeight: "700",
                      }}
                    >
                      {availableCount > 0 ? `Còn ${availableCount} khung` : "Hết lịch"}
                    </span>
                    <span
                      style={{
                        fontSize: "10px",
                        color: "#475569",
                        backgroundColor: "#F1F5F9",
                        padding: "3px 8px",
                        borderRadius: "999px",
                        fontWeight: "600",
                      }}
                    >
                      {court.surfaceType || "Thảm BWF"}
                    </span>
                  </div>
                </div>

                {filteredTimeSlots.length === 0 ? (
                  <div
                    style={{
                      padding: "16px 8px",
                      textAlign: "center",
                      fontSize: "12px",
                      color: "#64748B",
                    }}
                  >
                    Không có khung giờ hoạt động trong buổi này.
                  </div>
                ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "7px",
                  }}
                >
                  {filteredTimeSlots.map((time) => {
                    const status = getSlotStatus(court.id, time);
                    const cfg = slotVisualConfig[status];
                    const nextTime = getNextHalfHourStr(time);

                    return (
                      <button
                        key={time}
                        type="button"
                        onClick={() => {
                          if (status === "AVAILABLE") {
                            localStorage.setItem(
                              "zalo_preselect_booking",
                              JSON.stringify({
                                venueId: selectedVenue,
                                courtId: court.id,
                                date,
                                startTime: time,
                                endTime: getNextHalfHourStr(nextTime),
                              })
                            );
                            navigate("/");
                          } else if (status === "HOLDING") {
                            openSnackbar({
                              type: "warning",
                              text: "Khung giờ này đang giữ chỗ chờ quản trị viên xác nhận.",
                            });
                          }
                        }}
                        style={{
                          backgroundColor: cfg.bg,
                          color: cfg.color,
                          border: `1px solid ${cfg.border}`,
                          borderRadius: "10px",
                          padding: "7px 4px",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "2px",
                          opacity: status === "PASSED" ? 0.55 : 1,
                          cursor:
                            status === "AVAILABLE" || status === "HOLDING"
                              ? "pointer"
                              : "default",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "11px",
                            fontWeight: "800",
                            lineHeight: 1.2,
                          }}
                        >
                          {time}-{nextTime}
                        </span>
                        <span
                          style={{
                            fontSize: "9.5px",
                            fontWeight: "700",
                            opacity: 0.92,
                          }}
                        >
                          {status === "HOLDING"
                            ? "⏳ Đang giữ chỗ"
                            : status === "BOOKED"
                            ? "✕ Đã có lịch"
                            : status === "MAINTENANCE"
                            ? "Bảo trì"
                            : status === "PASSED"
                            ? "Đã qua"
                            : "Đặt ngay"}
                        </span>
                      </button>
                    );
                  })}
                </div>
                )}
              </div>
            );
          })}
        </div>
      ) : null}
    </Page>
  );
};

export default AvailabilityPage;
