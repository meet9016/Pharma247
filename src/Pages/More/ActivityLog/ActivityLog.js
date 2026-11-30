import React, { useEffect, useState } from "react";
import { useHistory } from "react-router-dom/cjs/react-router-dom.min";
import axios from "axios";
import { BsLightbulbFill } from "react-icons/bs";
import { TextField, InputAdornment, IconButton, Select, MenuItem } from "@mui/material";
import ClearIcon from "@mui/icons-material/Clear";
import SearchIcon from "@mui/icons-material/Search";
import Loader from "../../../componets/loader/Loader";
import NoData from "../../../componets/NoData/NoData";
import { ToastContainer } from "react-toastify";

const ActivityLog = () => {
  const history = useHistory();
  const token = localStorage.getItem("token");

  const [activityLogs, setActivityLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");

  const columns = [
    { id: "user_name", label: "User Name", minWidth: 150 },
    { id: "message", label: "Message", minWidth: 250 },
    { id: "date_time", label: "Date / Time", minWidth: 180 },
  ];

  const fetchActivityLogs = async (pageNumber = 1, limit = rowsPerPage) => {
    setIsLoading(true);
    try {
      let data = new FormData();
      data.append("page", pageNumber);
      data.append("limit", limit);

      const response = await axios.post("activity-logs-list", data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const resData = response?.data;
      const responseData = resData?.data;

      let list = [];
      if (Array.isArray(responseData)) {
        list = responseData;
      } else if (Array.isArray(responseData?.data)) {
        list = responseData.data;
      } else if (Array.isArray(responseData?.activity_logs)) {
        list = responseData.activity_logs;
      } else if (Array.isArray(responseData?.logs)) {
        list = responseData.logs;
      } else if (Array.isArray(resData?.logs)) {
        list = resData.logs;
      } else if (Array.isArray(resData?.activity_logs)) {
        list = resData.activity_logs;
      } else if (Array.isArray(resData?.data)) {
        list = resData.data;
      }

      // Check total records from response
      const rawTotal =
        resData?.total_records ??
        responseData?.total ??
        resData?.total ??
        responseData?.total_records ??
        resData?.total_count ??
        responseData?.total_count ??
        (list?.[0]?.count && Number(list[0].count) > list.length ? Number(list[0].count) : null);

      setActivityLogs(Array.isArray(list) ? list : []);

      if (rawTotal !== undefined && rawTotal !== null && Number(rawTotal) > 0) {
        setTotalRecords(Number(rawTotal));
      } else {
        // If backend did not provide total_records explicitly
        if (Array.isArray(list) && list.length === limit) {
          // Full page returned, so there is at least a next page
          setTotalRecords((prev) => Math.max(prev, pageNumber * limit + 1));
        } else {
          // Last page reached
          setTotalRecords((pageNumber - 1) * limit + (Array.isArray(list) ? list.length : 0));
        }
      }
    } catch (error) {
      console.error("API error:", error);
      if (error?.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("role");
        localStorage.clear();
        history.push("/");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchActivityLogs(currentPage, rowsPerPage);
  }, [currentPage, rowsPerPage]);

  const handleClick = (pageNum) => {
    setCurrentPage(pageNum);
  };

  const handlePrevious = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setCurrentPage(1);
  };

  const filteredLogs = activityLogs.filter((item) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    const userName = (item.user_name || item.username || item.name || "").toLowerCase();
    const message = (item.message || item.description || item.activity || item.action || "").toLowerCase();
    const dateTime = (item.date_time || item.created_at || item.datetime || "").toLowerCase();
    return userName.includes(term) || message.includes(term) || dateTime.includes(term);
  });

  // Support both server-side paginated and client-side loaded data
  const isClientPaginated = filteredLogs.length > rowsPerPage;
  const currentLogs = isClientPaginated
    ? filteredLogs.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage)
    : filteredLogs;

  const effectiveTotalRecords = searchTerm.trim()
    ? filteredLogs.length
    : Math.max(Number(totalRecords) || 0, activityLogs.length);

  const totalPages = Math.max(1, Math.ceil(effectiveTotalRecords / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage + 1;

  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />

      <div className="main_container" style={{ padding: "10px 20px" }}>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <span
              className="primary"
              style={{ fontWeight: 700, fontSize: "20px" }}
            >
              Activity-log
            </span>
            <BsLightbulbFill className="w-6 h-6 secondary hover-yellow" />
          </div>

          <div style={{ minWidth: "260px" }}>
            <TextField
              autoComplete="off"
              placeholder="Search Activity Logs..."
              size="small"
              value={searchTerm}
              onChange={handleSearchChange}
              sx={{
                width: "100%",
                "& .MuiOutlinedInput-root": {
                  borderRadius: "8px",
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" style={{ color: "gray" }} />
                  </InputAdornment>
                ),
                endAdornment: searchTerm ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={handleClearSearch}>
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
            />
          </div>
        </div>

        <div
          className="row border-b border-dashed mb-4"
          style={{ borderColor: "var(--color2)" }}
        ></div>

        <div
          className="overflow-x-auto px-4 py-0"
          style={{
            maxHeight: "75vh",
            overflowY: "auto",
            scrollbarWidth: "none",
            position: "relative",
          }}
        >
          <table
            className="w-full border-collapse custom-table"
            style={{
              whiteSpace: "nowrap",
              borderCollapse: "separate",
              borderSpacing: "0 6px",
            }}
          >
            <thead
              style={{
                position: "sticky",
                top: 0,
                zIndex: 1,
                backgroundColor: "white",
              }}
            >
              <tr>
                <th style={{ minWidth: 80, padding: "8px" }}>SR. No</th>
                {columns.map((column) => (
                  <th
                    key={column.id}
                    style={{ minWidth: column.minWidth, padding: "8px" }}
                  >
                    <span>{column.label}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody
              style={{
                background: currentLogs.length === 0 ? "#ffffff" : "transparent",
              }}
            >
              {isLoading ? (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    style={{
                      position: "relative",
                      height: "400px",
                      textAlign: "center",
                    }}
                  >
                    <Loader />
                  </td>
                </tr>
              ) : currentLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    style={{
                      textAlign: "center",
                      color: "gray",
                      borderRadius: "10px",
                      backgroundColor: "#ffffff",
                    }}
                  >
                    <NoData minHeight={"60vh"} />
                  </td>
                </tr>
              ) : (
                currentLogs.map((item, index) => (
                  <tr key={item.id || index}>
                    <td style={{ borderRadius: "10px 0 0 10px" }}>
                      {startIndex + index}
                    </td>
                    <td>
                      {item.user_name || item.username || item.name || "-"}
                    </td>
                    <td style={{ maxWidth: 450, whiteSpace: "normal" }}>
                      {item.message ||
                        item.description ||
                        item.activity ||
                        item.action ||
                        "-"}
                    </td>
                    <td style={{ borderRadius: "0 10px 10px 0" }}>
                      {item.date_time || item.created_at || item.datetime || "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Standard Pharma247 Pagination */}
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "1rem",
          }}
        >
          <button
            onClick={handlePrevious}
            className={`mx-1 px-3 py-1 rounded ${
              currentPage === 1
                ? "bg-gray-200 text-gray-700"
                : "secondary-bg text-white"
            }`}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          {currentPage > 2 && (
            <button
              onClick={() => handleClick(currentPage - 2)}
              className="mx-1 px-3 py-1 rounded bg-gray-200 text-gray-700"
            >
              {currentPage - 2}
            </button>
          )}
          {currentPage > 1 && (
            <button
              onClick={() => handleClick(currentPage - 1)}
              className="mx-1 px-3 py-1 rounded bg-gray-200 text-gray-700"
            >
              {currentPage - 1}
            </button>
          )}
          <button
            onClick={() => handleClick(currentPage)}
            className="mx-1 px-3 py-1 rounded secondary-bg text-white"
          >
            {currentPage}
          </button>
          {currentPage < totalPages && (
            <button
              onClick={() => handleClick(currentPage + 1)}
              className="mx-1 px-3 py-1 rounded bg-gray-200 text-gray-700"
            >
              {currentPage + 1}
            </button>
          )}
          <button
            onClick={handleNext}
            className={`mx-1 px-3 py-1 rounded ${
              currentPage >= totalPages
                ? "bg-gray-200 text-gray-700"
                : "secondary-bg text-white"
            }`}
            disabled={currentPage >= totalPages}
          >
            Next
          </button>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginLeft: "16px",
            }}
          >
            <span
              className="primary font-semibold"
              style={{ fontSize: "14px" }}
            >
              Rows per page:
            </span>
            <Select
              value={rowsPerPage}
              onChange={(e) => {
                const newRows = parseInt(e.target.value, 10);
                setRowsPerPage(newRows);
                setCurrentPage(1);
              }}
              size="small"
              sx={{
                height: "32px",
                borderRadius: "6px",
                color: "var(--color1)",
                fontWeight: "bold",
                fontFamily: "inherit",
                fontSize: "14px",
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "var(--color2) !important",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "var(--color2) !important",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: "var(--color2) !important",
                },
              }}
            >
              <MenuItem value={10}>10</MenuItem>
              <MenuItem value={25}>25</MenuItem>
              <MenuItem value={50}>50</MenuItem>
            </Select>
          </div>
        </div>
      </div>
    </>
  );
};

export default ActivityLog;
