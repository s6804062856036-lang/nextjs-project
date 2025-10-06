"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import ThemeSwitcher from "@/app/components/theme/theme-switcher";
import { useFirebaseData } from "@/app/components/hooks/useFirebase";
import { set, ref as dbRef } from "firebase/database";

// Sub-component: Header
function Header() {
  return (
    <>
      <div className="flex justify-between items-start">
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Smart Laptop Cooling Pad
          </h1>
          <p className="text-gray-900 text-md dark:text-gray-100 mt-1">
            ระบบตรวจวัดอุณหภูมิ Real-time
          </p>
        </div>

        <ThemeSwitcher />
      </div>
    </>
  );
}

function MetricCards({
  currentTemp,
  minTemp,
  limitTemperature,
  currentIsDetect,
  setOpenLimitModal,
  setEditLimitTemperature,
}: {
  currentTemp: number;
  minTemp: number;
  limitTemperature: number;
  currentIsDetect: boolean;
  setOpenLimitModal: (open: boolean) => void;
  setEditLimitTemperature: (value: string) => void;
}) {
  // ✅ คำนวณ status ใหม่โดยไม่แก้ props
  const displayStatus = minTemp > limitTemperature ? "ร้อน" : "เย็น";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
      <div className="card-3d bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md">
        <h3 className="text-gray-900 dark:text-gray-100">อุณหภูมิปัจจุบัน</h3>
        <p className="text-3xl font-bold">{currentTemp.toFixed(1)}°C</p>
      </div>
      <div className="card-3d bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md">
        <h3 className="text-gray-900 dark:text-gray-100">อุณหภูมิเฝ้าระวัง</h3>
        <p className="text-3xl font-bold text-orange-500">
          {limitTemperature.toFixed(1)}°C
        </p>
        <button
          onClick={() => {
            setEditLimitTemperature(limitTemperature.toString());
            setOpenLimitModal(true);
          }}
          className="btn-3d cursor-pointer bg-blue-500 text-white px-3 py-1 rounded-lg mt-2 absolute top-4 right-4"
        >
          แก้ไข
        </button>
        {/* <p className="text-sm">
          {displayStatus === "ร้อน" ? "เกินค่า Limit" : "ปกติ"}
        </p> */}
      </div>
      <div className="card-3d bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md relative">
        <h3 className="text-gray-900 dark:text-gray-100">สถานะ</h3>
        <p className="text-3xl font-bold">{displayStatus}</p>
      </div>
      <div className="card-3d bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md">
        <h3 className="text-gray-900 dark:text-gray-100">สถานะการทำงานของพัดลม</h3>
        <p className="text-3xl font-bold">
          {currentIsDetect ? "ทำงาน" : "ไม่ทำงาน"}
        </p>
      </div>
    </div>
  );
}

// Sub-component: AI Analysis Section
function AIAnalysisSection({
  data,
  aiAnalysis,
  isAnalyzing,
  handleAIAnalysis,
}: {
  data: any[];
  aiAnalysis: string;
  isAnalyzing: boolean;
  handleAIAnalysis: () => void;
}) {
  return (
    <div className="card-3d bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md flex flex-col space-y-3">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-gray-900 text-2xl dark:text-gray-100">
            AI Analysis
          </h1>
          <p className="text-sm">วิเคราะห์ข้อมูลอุณหภูมิด้วย AI</p>
        </div>
        <button
          onClick={handleAIAnalysis}
          disabled={isAnalyzing || data.length === 0}
          className="btn-3d cursor-pointer bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center disabled:opacity-50"
        >
          {isAnalyzing ? "กำลังวิเคราะห์..." : "🧠 Ask AI"}
        </button>
      </div>
      {aiAnalysis && (
        <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg text-gray-900 dark:text-gray-100">
          {aiAnalysis}
        </div>
      )}
    </div>
  );
}

// Sub-component: Temperature Graph
function TempGraph({
  tempChartData,
  limitTemperature,
}: {
  tempChartData: any[];
  limitTemperature: number;
}) {
  // Custom Tooltip Component for Temperature Graph
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
          <p className="text-gray-900 dark:text-gray-100">{`Timestamp: ${label}`}</p>
          <p className="text-blue-500">{`Temperature: ${payload[0].value}°C`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="card-3d">
      <div className="mb-5">
        <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
          กราฟอุณหภูมิ
        </h3>
        <p className="text-gray-700 dark:text-gray-300 text-base leading-relaxed">
          สถานะอุณหภูมิของ Laptop
        </p>
      </div>
      <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-3xl shadow-3xl p-6">
        <h3 className="text-gray-900 mb-8 text-xl dark:text-gray-100">
          อุณหภูมิ
        </h3>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={tempChartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#4B5563" />
            <XAxis dataKey="timestamp" />
            <YAxis domain={[18, "auto"]} />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="temp"
              stroke="#3B82F6"
              strokeWidth={3}
              dot={{ r: 4, fill: "#3B82F6" }}
              activeDot={{ r: 6, fill: "#2563EB" }}
              name="Temperature"
            />
            <ReferenceLine
              y={limitTemperature}
              stroke="red"
              label={{
                value: `อุณหภูมิเฝ้าระวัง ${limitTemperature.toFixed(1)}°C`,
                position: "insideTopRight",
                fill: "red",
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function FanGraph({
  fanChartData,
  fanTickFormatter,
}: {
  fanChartData: any[];
  fanTickFormatter: (value: number) => string;
}) {
  // Custom Tooltip Component for Fan Graph
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
          <p className="text-gray-900 dark:text-gray-100">{`Timestamp: ${label}`}</p>
          <p className="text-blue-500">{`Fan Status: ${payload[0].value === 1 ? "ทำงาน" : "ไม่ทำงาน"}`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="card-3d">
      <div className="mb-5">
        <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
          กราฟการทำงานของพัดลม
        </h3>
        <p className="text-gray-700 dark:text-gray-300 text-base leading-relaxed">
          สถานะการทำงานของพัดลมตามอุณหภูมิและตรวจจับการวาง Laptop
        </p>
      </div>
      <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-3xl shadow-3xl p-6">
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={fanChartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#4B5563" />
            <XAxis dataKey="timestamp" />
            <YAxis
              domain={[0, 1]}
              ticks={[0, 1]}
              tickFormatter={fanTickFormatter}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="step"
              dataKey="fanStatus"
              stroke="#3B82F6"
              strokeWidth={3}
              dot={{ r: 4, fill: "#3B82F6" }}
              activeDot={{ r: 6, fill: "#2563EB" }}
              name="Fan Status"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// Sub-component: Data Table
function DataTable({
  currentData,
  currentPage,
  totalPages,
  setCurrentPage,
}: {
  currentData: any[];
  currentPage: number;
  totalPages: number;
  setCurrentPage: (page: number) => void;
}) {
  return (
    <div className="card-3d">
      <div className="mb-5">
        <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
          Logs
        </h3>
        <p className="text-gray-700 dark:text-gray-300 text-base leading-relaxed">
          บันทึกการทำงาน
        </p>
      </div>
      <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-3xl shadow-3xl p-6 mt-2">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-gray-900 dark:text-gray-100">
            <thead className="bg-gray-100 dark:bg-gray-700 rounded-tl-2xl rounded-tr-2xl">
              <tr>
                <th className="px-4 py-3 font-semibold">No.</th>
                <th className="px-4 py-3 font-semibold">Laptop Detect</th>
                <th className="px-4 py-3 font-semibold">Temperature (°C)</th>
                <th className="px-4 py-3 font-semibold">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {currentData.map((item, index) => (
                <tr
                  key={index}
                  className="border-b border-gray-200 dark:border-gray-700 hover:translate-y-[-2px] transform-gpu transition-all duration-300 hover:shadow-xl"
                >
                  <td className="px-4 py-3">
                    {(currentPage - 1) * 5 + index + 1}
                  </td>
                  <td className="px-4 py-3">
                    <p
                      className={`inline-flex items-center rounded-md px-2 py-1 text-md font-medium ${item.isDetect
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-400/10 text-gray-400"
                        }`}
                    >
                      {item.isDetect !== undefined
                        ? item.isDetect.toString()
                        : "N/A"}
                    </p>
                  </td>
                  <td className="px-4 py-3">{item.temp}</td>
                  <td className="px-4 py-3">{item.timestamp || "N/A"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex justify-between items-center mt-4">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
            className="btn-3d px-4 cursor-pointer py-2 rounded-lg disabled:opacity-50 disabled:translate-y-0"
          >
            Previous
          </button>
          <span className="text-gray-900 dark:text-gray-100">
            Page {currentPage} of {totalPages}
          </span>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
            className="btn-3d px-4 cursor-pointer py-2 rounded-lg disabled:opacity-50 disabled:translate-y-0"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

function LogsSection({ logs }: { logs: any[] }) {
  return (
    <div className="card-3d">
      <div className="mb-5">
        <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
          MCU Logs
        </h3>
        <p className="text-gray-700 dark:text-gray-300 text-base leading-relaxed">
          บันทึกการทำงานจาก MCU
        </p>
      </div>
      <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-3xl shadow-3xl p-6">
        <div className="overflow-x-auto max-h-96 relative">
          <table className="w-full text-left text-gray-900 dark:text-gray-100">
            <thead className="bg-gray-100 dark:bg-gray-700 rounded-tl-2xl rounded-tr-2xl sticky top-0 z-10">
              <tr>
                <th className="px-4 py-3 font-semibold">Timestamp</th>
                <th className="px-4 py-3 font-semibold">Message</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log, index) => (
                <tr
                  key={index}
                  className="border-b border-gray-200 dark:border-gray-700"
                >
                  <td className="px-4 py-3">{log.timestamp || "N/A"}</td>
                  <td className="px-4 py-3">{log.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Sub-component: Limit Temperature Modal
function LimitModal({
  openLimitModal,
  setOpenLimitModal,
  editLimitTemperature,
  setEditLimitTemperature,
  savingLimit,
  handleSaveLimit,
}: {
  openLimitModal: boolean;
  setOpenLimitModal: (open: boolean) => void;
  editLimitTemperature: string;
  setEditLimitTemperature: (value: string) => void;
  savingLimit: boolean;
  handleSaveLimit: (e: React.FormEvent) => void;
}) {
  if (!openLimitModal) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg w-96">
        <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-gray-100">
          เปลี่ยนค่า Limit Temperature
        </h2>
        <form onSubmit={handleSaveLimit} className="space-y-4">
          <input
            type="number"
            value={editLimitTemperature}
            onChange={(e) => setEditLimitTemperature(e.target.value)}
            className="w-full border px-3 py-2 rounded-lg dark:text-white text-gray-900"
          />
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setOpenLimitModal(false)}
              className="px-4 py-2 cursor-pointer rounded-lg bg-gray-400 text-white"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={savingLimit}
              className="px-4 py-2 cursor-pointer rounded-lg bg-blue-500 text-white disabled:opacity-50"
            >
              {savingLimit ? "กำลังบันทึก..." : "บันทึก"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function HomePage() {
  const {
    data,
    limitTemperature,
    logs,
    loading,
    error,
    lastUpdate,
    isConnected,
    database,
  } = useFirebaseData();

  const [timestampFilters, setTimestampFilters] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [openLimitModal, setOpenLimitModal] = useState(false);
  const [editLimitTemperature, setEditLimitTemperature] = useState<string>("");
  const [savingLimit, setSavingLimit] = useState(false);

  const itemsPerPage = 5;

  // Effects
  useEffect(() => {
    if (data.length > 0 && timestampFilters.length === 0) {
      setTimestampFilters(data.map((d) => d.timestamp));
    }
  }, [data, timestampFilters]);

  useEffect(() => {
    setCurrentPage(1);
  }, [timestampFilters]);

  // Filtered and paginated data
  const filteredData = data.filter(
    (item) =>
      timestampFilters.length === 0 || timestampFilters.includes(item.timestamp)
  );
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const tableData = [...filteredData].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  const currentData = tableData.slice(startIndex, endIndex);

  // Metrics
  const currentTemp = data.length > 0 ? data[data.length - 1].temp : 0;
  const minTemp = data.length > 0 ? Math.min(...data.map((d) => d.temp)) : 0;
  const currentIsDetect =
    data.length > 0 ? data[data.length - 1].isDetect : false;

  // จำนวนจุดในกราฟตามขนาดหน้าจอ
  const [chartPoints, setChartPoints] = useState(20);

  useEffect(() => {
    function handleResize() {
      const width = window.innerWidth;

      if (width < 480) {
        setChartPoints(5); // มือถือเล็ก
      } else if (width < 640) {
        setChartPoints(10); // มือถือทั่วไป
      } else if (width < 768) {
        setChartPoints(15); // แท็บเล็ต
      } else {
        setChartPoints(20); // เดสก์ท็อป
      }
    }

    handleResize(); // เรียกครั้งแรก
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const tempChartData = useMemo(() => {
    return data.slice(-chartPoints).map((item) => ({
      timestamp: item.timestamp,
      temp: item.temp,
    }));
  }, [data, chartPoints]);

  const fanChartData = useMemo(() => {
    return data.slice(-chartPoints).map((item) => ({
      timestamp: item.timestamp,
      fanStatus: item.isDetect ? 1 : 0,
    }));
  }, [data, chartPoints]);

  // Functions
  const fanTickFormatter = (value: number) => {
    if (value === 0) return "ไม่ทำงาน";
    if (value === 1) return "ทำงาน";
    return "";
  };

  const handleAIAnalysis = async () => {
    if (data.length === 0) return;
    setIsAnalyzing(true);
    try {
      const dataForAI = data.map(({ ...rest }) => rest);
      const prompt = `จากข้อมูลอุณหภูมิของ laptop ทั้งหมดที่ส่งให้นี้ ช่วยวิเคราะห์ว่าเป็นอุณหภูมิที่ปกติหรือไม่ เมื่อเปรียบเทียบกับค่าเฉลี่ยของอุณหภูมิ laptop โดยทั่วไป ให้สรุปสั้นๆอ่านง่าย ข้อมูล=${JSON.stringify(
        dataForAI
      )}`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=AIzaSyCacZ6nqng_PaouMiy_a4C7TCX1OkoY6Bo`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      const result = await response.json();
      if (result.candidates && result.candidates[0]) {
        setAiAnalysis(result.candidates[0].content.parts[0].text);
      } else {
        setAiAnalysis("ไม่สามารถวิเคราะห์ข้อมูลได้ในขณะนี้");
      }
    } catch (error) {
      console.error("AI Analysis error:", error);
      setAiAnalysis("เกิดข้อผิดพลาดในการวิเคราะห์ข้อมูล");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveLimit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(editLimitTemperature);
    if (isNaN(num)) return;
    setSavingLimit(true);
    try {
      await set(dbRef(database, "settings/limitTemperature"), num);
      setOpenLimitModal(false);
    } catch (err) {
      alert("เกิดข้อผิดพลาดในการบันทึกค่า");
    } finally {
      setSavingLimit(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        กำลังโหลดข้อมูล...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-500">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-black p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <Header />
        <MetricCards
          currentTemp={currentTemp}
          minTemp={minTemp}
          currentIsDetect={currentIsDetect}
          limitTemperature={limitTemperature}
          setOpenLimitModal={setOpenLimitModal}
          setEditLimitTemperature={setEditLimitTemperature}
        />
        <AIAnalysisSection
          data={data}
          aiAnalysis={aiAnalysis}
          isAnalyzing={isAnalyzing}
          handleAIAnalysis={handleAIAnalysis}
        />
        <TempGraph
          tempChartData={tempChartData}
          limitTemperature={limitTemperature}
        />
        <FanGraph
          fanChartData={fanChartData}
          fanTickFormatter={fanTickFormatter}
        />
        <DataTable
          currentData={currentData}
          currentPage={currentPage}
          totalPages={totalPages}
          setCurrentPage={setCurrentPage}
        />
        <LogsSection logs={logs} />
      </div>
      <LimitModal
        openLimitModal={openLimitModal}
        setOpenLimitModal={setOpenLimitModal}
        editLimitTemperature={editLimitTemperature}
        setEditLimitTemperature={setEditLimitTemperature}
        savingLimit={savingLimit}
        handleSaveLimit={handleSaveLimit}
      />
    </div>
  );
}
