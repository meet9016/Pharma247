import { useHistory } from "react-router-dom/cjs/react-router-dom.min";
import { useParams } from "react-router-dom";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import React, { useEffect, useState, useRef } from "react";
import Header from "../../../Header";
import axios from "axios";
import Loader from "../../../../componets/loader/Loader";
import { TablePagination, Button } from "@mui/material";
import { BsLightbulbFill } from "react-icons/bs";
import { toast } from "react-toastify";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";


import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  InputLabel,
  ListItemText,
  MenuItem,
  Select,
  IconButton,
  TextField

} from "@mui/material";

const DistributerView = () => {
  const { id } = useParams();
  const history = useHistory();
  const [tableData, setTableData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const token = localStorage.getItem("token");
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(0);
  const [CNAmount, setCNAmount] = useState("");
  const [openAddPopUp, setOpenAddPopUp] = useState(false);

  const [companyName, setCompanyName] = useState("");
  const [errors, setErrors] = useState({});



  const PaymentHistory = [
    { id: "bill_no", label: "Bill No", minWidth: 150 },
    { id: "payment_date", label: "Payment Date", minWidth: 150 },
    { id: "payment_mode", label: "Payment Mode", minWidth: 150 },
    { id: "bill_amount", label: "Bill Amount", minWidth: 150 },
    { id: "paid_amount", label: "Paid Amount", minWidth: 150 },
    { id: "due_amount", label: "Due Amount", minWidth: 150 },
  ];
  /*<======================================================================= get distributor details  =======================================================================> */

  useEffect(() => {
    distributerDetail(id);
    purchaseReturnData(id);
  }, [page, rowsPerPage, id]);

  const resetAddDialog = () => {
    setCompanyName("");
    setErrors({});
    setOpenAddPopUp(false);
  };

  // const validData = () => {
  //   const newErrors = {};
  //   if (!companyName) {
  //     newErrors.companyName = "Company Name is required";
  //     toast.dismiss();
  //     toast.error(newErrors.companyName);
  //   }
  //   setErrors(newErrors);
  //   const isValid = Object.keys(newErrors).length === 0;
  //   if (isValid) {
  //     AddCompany();
  //   }
  //   return isValid;
  // };

  const validData = () => {
    const newErrors = {};

    if (!companyName) {
      newErrors.companyName = "Company Name is required";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    AddCompany();
  };

  const AddCompany = (id) => {
    let data = new FormData();
    data.append("id", id);
    data.append("conpany_name", id);


    setIsLoading(true);
    try {
      axios
        .post("", data, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        .then((response) => {
          resetAddDialog();
          setIsLoading(false);
        });
    } catch (error) {
      console.error("API error:", error);
      if (error?.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("role");
        localStorage.clear();
        history.push("/");
      }
    }
  };

  const distributerDetail = (id) => {
    let data = new FormData();
    data.append("id", id);
    const params = {
      id: id,
      page: page + 1,
      limit: rowsPerPage,
    };
    setIsLoading(true);
    try {
      axios
        .post("view-distributer?", data, {
          params: params,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        .then((response) => {
          setTableData(response.data.data);
          setIsLoading(false);
        });
    } catch (error) {
      console.error("API error:", error);
      if (error?.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("role");
        localStorage.clear();
        history.push("/");
      }
    }
  };

  /*<============================================================================== pagination  ==============================================================================> */

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  /*<========================================================================== get list of company  ==========================================================================> */

  const handleGetCompanyList = async () => {

    let data = new FormData();
    data.append("id", id);

    try {
      // Fetch data from the API
      const response = await axios.post("distributer-company-list", data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const distributorData = response.data.data;

      // Pass the fetched data to generate the PDF
      downloadPDF(distributorData);
    } catch (error) {
      console.error("Error fetching distributor data:", error);
      if (error?.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("role");
        localStorage.clear();
        history.push("/");
      }
    }
  };
  /*<========================================================================== get list of company  ==========================================================================> */

  const purchaseReturnData = async (id) => {
    if (!id) { return; }
    let data = new FormData();
    data.append("distributor_id", id);
    try {
      await axios
        .post("purchase-return-pending-bills", data, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        .then((response) => {
          setCNAmount(response.data);
        });
    } catch (error) {
      if (error.response.data.status == 400) {
        toast.dismiss();
        toast.error(error.response.data.message);
      } else {
        if (error?.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("userId");
          localStorage.removeItem("role");
          localStorage.clear();
          history.push("/");
        }
      }
    }
  };
  /*<============================================================================ download pdf  ============================================================================> */

  const downloadPDF = (distributorData) => {
    const { name, company_list } = distributorData;

    const content = `
          <html>
            <head>
              <title>Company List</title>
              <style>
                body { font-family: Arial, sans-serif; }
                h1 { font-size: 20px; text-align: center; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f4f4f4; font-weight: bold; }
              </style>
            </head>
            <body>
              <h1>Distributor: ${name}</h1>
              <table>
                <thead>
                  <tr>
                    <th>sr no</th>
                    <th>Company Name</th>
                  </tr>
                </thead>
                <tbody>
                  ${company_list
        .map(
          (company, index) =>
            `<tr>
                          <td>${index + 1}</td>
                          <td>${company}</td>
                        </tr>`
        )
        .join("")}
                </tbody>
              </table>
            </body>
          </html>
        `;

    // Open a new tab and write the content to it
    const printWindow = window.open("", "_blank", "width=1000,height=800");
    printWindow.document.write(content);
    printWindow.document.close();

    // Trigger print dialog
    printWindow.print();
  };

  useEffect(() => {
    const handleShortcut = (e) => {
      if (e.altKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        validData();   //  same function as Save button
      }
    };

    window.addEventListener("keydown", handleShortcut);

    return () => {
      window.removeEventListener("keydown", handleShortcut);
    };
  }, [companyName]);

  /*<============================================================================== UI  ==============================================================================> */

  return (
    <>
      {isLoading ? (
        <div className="loader-container ">
          <Loader />
        </div>
      ) : (
        <div className="paddin12-8">
          <div className="px-4 py-3 dst_main_hdree">
            <div
              className="py-3 dst_main_hdr_oth"
              style={{
                display: "flex",
                gap: "4px",
                justifyContent: "space-between",
              }}
            >
              <div
                className=""
                style={{ display: "flex", gap: "4px", alignItems: "center" }}
              >
                <span
                  style={{
                    color: "var(--color2)",
                    display: "flex",
                    alignItems: "center",
                    fontWeight: 700,
                    fontSize: "20px",
                  }}
                  onClick={() => {
                    history.push("/distributorList");
                  }}
                  className="cursor-pointer cust_header_txt_main_og"
                >
                  Distributor
                </span>
                <ArrowForwardIosIcon
                  className="cust_header_txt_og"
                  style={{ fontSize: "20px", color: "var(--color1)" }}
                />
                <span
                  className="cust_header_txt_og"
                  style={{
                    color: "var(--color1)",
                    display: "flex",
                    alignItems: "center",
                    fontWeight: 700,
                    fontSize: "20px",
                  }}
                >
                  View{" "}
                </span>
                <ArrowForwardIosIcon
                  className="cust_header_txt_og"
                  style={{ fontSize: "20px", color: "var(--color1)" }}
                />
                <span
                  className="cust_header_txt_og"
                  style={{
                    color: "var(--color1)",
                    display: "flex",
                    alignItems: "center",
                    fontWeight: 700,
                    fontSize: "20px",
                  }}
                >
                  {tableData.name}
                </span>
                <BsLightbulbFill className="w-6 h-6 secondary hover-yellow align-center" />
              </div>
              <div className="flex gap-2">


                {/* <Button
                  variant="contained"
                  style={{ background: "var(--color1)", display: "flex" }}
                  className="gap-2"
                  onClick={() => { setOpenAddPopUp(true) }}
                >
                  <AddIcon className="" />
                  Add Company
                </Button> */}

                <Button
                  className="gap-7"
                  variant="contained"
                  style={{
                    background: "var(--color1)",
                    color: "white",
                    textTransform: "none",
                    display: "flex",
                  }}
                  onClick={() => handleGetCompanyList()}
                >
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <img
                      src="/csv-file.png"
                      className=" report-icon absolute "
                      alt="csv "
                    />
                  </div>
                  Download Compony List
                </Button>

              </div>

            </div>
            <div
              className="rounded-md p-3"
            // style={{
            //   backgroundColor: "rgb(63 98 18 / 11%)",
            // }}
            >


              {/* <div
                className="firstrow flex header_main_txt_othr"
                style={{ background: "none" }}
              >
                <div className="distributor-detail">
                  <span className="heading_othr ">Distributor Name</span>
                  <span className="data_bg">
                    {tableData.name ? tableData.name : "____"}
                  </span>
                </div>
                <div className="distributor-detail">
                  <span className="heading_othr ">GST/IN Number</span>
                  <span className="data_bg">
                    {tableData.gst_number ? tableData.gst_number : "____"}
                  </span>
                </div>
                <div className="distributor-detail">
                  <span className="heading_othr ">Email</span>
                  <span
                    className="data_bg"
                    style={{ textTransform: "lowercase" }}
                  >
                    {tableData.email ? tableData.email : "____"}
                  </span>
                </div>
                <div className="distributor-detail">
                  <span className="heading_othr ">Mobile No.</span>
                  <span className="data_bg">
                    {tableData.phone_number ? tableData.phone_number : "____"}
                  </span>
                </div>
                <div className="distributor-detail">
                  <span className="heading_othr ">Address</span>
                  <span className="data_bg">
                    {tableData.address ? tableData.address : "____"}
                  </span>
                </div>
                <div className="distributor-detail">
                  <span className="heading_othr ">Bank Name</span>
                  <span className="data_bg">
                    {tableData.bank_name ? tableData.bank_name : "____"}
                  </span>
                </div>
                <div className="distributor-detail">
                  <span className="heading_othr ">Account No.</span>
                  <span className="data_bg">
                    {tableData.account_no ? tableData.account_no : "____"}
                  </span>
                </div>
                <div className="distributor-detail">
                  <span className="heading_othr ">IFSC Code</span>
                  <span className="data_bg">
                    {tableData.ifsc_code ? tableData.ifsc_code : "____"}
                  </span>
                </div>
                <div className="distributor-detail">
                  <span className="heading_othr ">Credit Period</span>
                  <span className="data_bg">
                    {tableData.credit_due_days
                      ? tableData.credit_due_days
                      : "____"}
                  </span>
                </div>
                <div className="distributor-detail">
                  <span className="heading_othr ">Total Bill Amount</span>
                  <span className="data_bg">
                    {tableData.total_bill_amount
                      ? tableData.total_bill_amount
                      : "____"}
                  </span>
                </div>
                <div className="distributor-detail">
                  <span className="heading_othr ">Total Paid Amount</span>
                  <span className="data_bg">
                    {tableData.total_paid_amount
                      ? tableData.total_paid_amount
                      : "____"}
                  </span>
                </div>
                <div className="distributor-detail">
                  <span className="heading_othr ">Total due Amount</span>
                  <span className="data_bg">
                    {tableData.total_due_amount
                      ? tableData.total_due_amount
                      : "____"}
                  </span>
                </div>
                <div className="distributor-detail">
                  <span className="heading_othr ">CN Amount</span>
                  <span className="data_bg">
                    {tableData.total_cn_amount
                      ? tableData.total_cn_amount
                      : "____"}
                  </span>
                </div>
              </div> */}



              <div className="scroll-wrapper">
                <div
                  className="firstrow"
                  style={{
                    display: "flex",
                    alignItems: "stretch",
                    marginTop: "0.5rem",
                    background: "#E0E3DC",
                    border: "1px solid #e7ebe0",
                    borderRadius: "12px",
                    boxShadow:
                      "0 1px 2px rgba(15,23,42,0.04), 0 8px 24px -12px rgba(63,98,18,0.15)",
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  {/* Left accent */}
                  <div
                    style={{
                      width: "5px",
                      background: "linear-gradient(180deg, #3f6212 0%, #65a30d 50%, #84cc16 100%)",
                      flexShrink: 0,
                    }}
                  />
                  {/* Fields */}
                  <div
                    style={{
                      flex: 1,
                      display: "grid",
                      gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                      alignItems: "center",
                    }}
                  >
                    {[
                      { label: "Distributor Name", value: tableData.name, mono: true },
                      { label: "GST/IN Number", value: tableData.gst_number },
                      { label: "Email", value: tableData.email, },
                      { label: "Mobile No.", value: tableData.phone_number, cap: true },
                      { label: "Address", value: tableData.address, },
                      { label: "Bank Name", value: tableData.bank_name, },
                      { label: "Account No.", value: tableData.account_no, },
                      { label: "IFSC Code", value: tableData.ifsc_code },
                      { label: "Credit Period", value: tableData.credit_due_days },
                      { label: "Total Bill Amount", value: tableData.total_bill_amount },
                      { label: "Total Paid Amount", value: tableData.total_paid_amount },
                      { label: "Total due Amount", value: tableData.total_due_amount },
                      { label: "CN Amount", value: tableData.total_cn_amount },
                    ].map((item, idx, arr) => (
                      <div
                        key={item.label}
                        className="detail_main"
                        style={{
                          minWidth: 0,
                          padding: "12px 16px",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "center",
                          gap: "4px",
                          borderRight: idx < arr.length - 1 ? "1px solid #7c8d66" : "none",
                          position: "relative",
                        }}
                      >
                        <span
                          className="heading"
                          style={{
                            fontSize: "14px",
                            fontWeight: 700,
                            color: "#3f6212",
                            letterSpacing: "0.01em",
                          }}
                        >
                          {item.label}
                        </span>

                        {item.pill ? (
                          <span
                            style={{
                              alignSelf: "flex-start",
                              fontSize: "0.78rem",
                              fontWeight: 600,
                              color: "#3f6212",
                              background: "#ecfccb",
                              border: "1px solid #d9f99d",
                              padding: "2px 10px",
                              borderRadius: "999px",
                              textTransform: "capitalize",
                              whiteSpace: "nowrap",
                              maxWidth: "100%",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                            title={String(item.value ?? "")}
                          >
                            {item.value}
                          </span>
                        ) : (
                          <span
                            className="data"
                            style={{
                              fontSize: "15px",
                              fontWeight: 600,
                              color: item.accent || "#000000",

                              textTransform: item.cap ? "capitalize" : "none",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              letterSpacing: item.mono ? "-0.01em" : "normal",
                            }}
                            title={String(item.value ?? "")}
                          >
                            {item.value || "—"}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>



            </div>
            <div className=" bg-white mt-5">
              <div className="overflow-x-auto mt-4">
                <table
                  className="w-full border-collapse custom-table"
                  style={{
                    whiteSpace: "nowrap",
                    borderCollapse: "separate",
                    borderSpacing: "0 6px",
                    overflow: "auto",
                  }}
                >
                  <thead className="w-full border-collapse">
                    <tr>
                      {PaymentHistory.map((column, index) => (
                        <th
                          key={column.id}
                          style={{ minWidth: column.minWidth }}
                        >
                          {column.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  {/* <tbody style={{ backgroundColor: "#3f621217" }}>            
                    {tableData?.payment_list?.map((item, index) => (
                      <tr key={index}>
                        {PaymentHistory.map((column, colIndex) => (   
                          <td
                            key={column.id}
                            className={`text-lg ${column.id === "due_amount"
                              ? "text-red-500"
                              : "text-dark"
                              }`}
                            style={
                              colIndex === 0
                                ? { borderRadius: "10px 0 0 10px" }
                                : colIndex === PaymentHistory.length - 1
                                  ? { borderRadius: "0 10px 10px 0" }
                                  : {}
                            }
                          >
                            
                            {column.id === "bill_no" ? (
                              <a
                                href={`/purchaseView/${item.purches_id}`}
                                target="_blank"
                                className="primary"
                                rel="noopener"
                              >
                                {item[column.id]}
                              </a>
                            ) : (
                              item[column.id]
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody> */}
                  <tbody style={{ backgroundColor: "#3f621217" }}>
                    {tableData?.payment_list?.length > 0 ? (
                      tableData.payment_list.map((item, index) => (
                        <tr key={index}>
                          {PaymentHistory.map((column, colIndex) => (
                            <td
                              key={column.id}
                              className={`text-lg ${column.id === "due_amount"
                                ? "text-red-500"
                                : "text-dark"
                                }`}
                              style={
                                colIndex === 0
                                  ? { borderRadius: "10px 0 0 10px" }
                                  : colIndex === PaymentHistory.length - 1
                                    ? { borderRadius: "0 10px 10px 0" }
                                    : {}
                              }
                            >

                              {column.id === "bill_no" ? (
                                <a
                                  href={`/purchaseView/${item.purches_id}`}
                                  target="_blank"
                                  className="primary"
                                  rel="noopener"
                                >
                                  {item[column.id]}
                                </a>
                              ) : (
                                item[column.id]
                              )}
                            </td>
                          ))}
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={PaymentHistory.length}
                          style={{
                            textAlign: "center",
                            padding: "10px",
                            fontWeight: "600",
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px', width: '100%' }}>
                            {!isLoading && <img src="/distributor.png" alt="No Items Available" style={{ maxWidth: '300px', height: 'auto' }} />}
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div>
                {tableData?.payment_list?.length > 0 && (
                  <TablePagination
                    rowsPerPageOptions={[5, 10, 12]}
                    component="div"
                    count={tableData?.payment_list?.[0]?.count}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      <Dialog
        className="custom-dialog modal_991"
        open={openAddPopUp}
      >
        <DialogTitle
          id="alert-dialog-title"
          style={{ fontWeight: 700 }}
        >
          Add Company
        </DialogTitle>
        <IconButton
          aria-label="close"
          onClick={resetAddDialog}
          sx={{
            position: "absolute",
            right: 8,
            top: 8,
            color: "#ffffff",
          }}
        >
          <CloseIcon />
        </IconButton>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            <div className="bg-white">
              <div className="mainform bg-white rounded-lg flex flex-col gap-5">
                <div className="row gap-3 sm:flex-nowrap flex-wrap">
                  <div className="fields add_new_item_divv">
                    <label className="label secondary">Company Name <span className="text-red-600  ">*</span></label>
                    <TextField
                      value={companyName}
                      placeholder="Company Name"
                      // onChange={(e) => setCompanyName(e.target.value)}
                      onChange={(e) => {
                        setCompanyName(e.target.value);

                        if (e.target.value) {
                          setErrors((prev) => ({
                            ...prev,
                            companyName: ""
                          }));
                        }
                      }}
                      // error={!!errors.companyName}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          "& fieldset": {
                            borderColor: errors.companyName ? "red !important" : "",
                          },
                          "&:hover fieldset": {
                            borderColor: errors.companyName ? "red !important" : "",
                          },
                          "&.Mui-focused fieldset": {
                            borderColor: errors.companyName ? "red !important" : "",
                          },
                        },
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          validData();
                        }
                      }}
                      InputProps={{
                        sx: {
                          padding: 0,
                          '& input': {
                            padding: '10px 15px', // Lower vertical padding for the input
                            fontSize: '14px',
                          }
                        }
                      }}
                    >
                    </TextField>
                    {errors.companyName && (
                      <div style={{ color: "red", fontSize: "12px", marginTop: "4px" }}>
                        {errors.companyName}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </DialogContentText>
        </DialogContent>
        <DialogActions style={{ padding: "20px 24px" }}>
          <Button
            autoFocus
            variant="contained"
            style={{
              backgroundColor: "var(--COLOR_UI_PHARMACY)",
              color: "white",
            }}
            onClick={validData}
          >
            Save
          </Button>
          <Button
            autoFocus
            variant="contained"
            onClick={resetAddDialog}
            color="error"
          >
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
export default DistributerView;
