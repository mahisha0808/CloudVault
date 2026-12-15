
import { useEffect, useState, useRef } from "react";

import {
  Upload,
  FileText,
  Eye,
  RefreshCw,
  Cloud,
  CheckCircle,
  Clock,
  AlertCircle,
  HardDrive,
  Database,
  Globe,
  Search,
  LayoutDashboard,
  FolderOpen,
  ShieldCheck,
  ArrowUpRight,
  Activity,
  Zap,
  X,
  Menu
} from "lucide-react";

import "./App.css";

const API = import.meta.env.VITE_API_URL;

function App() {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [dragging, setDragging] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const fileInputRef = useRef(null);

  // FETCH FILES
  const fetchFiles = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/api/files`);

      if (!response.ok) {
        throw new Error("Unable to fetch files");
      }

      const data = await response.json();

      setFiles(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  // SELECT FILE
  const selectFile = (file) => {
    if (file) {
      setSelectedFile(file);
      setMessage("");
    }
  };

  // UPLOAD FILE
  const handleUpload = async () => {
    if (!selectedFile) {
      setMessage("Please select a file first");
      return;
    }

    try {
      setUploading(true);
      setMessage("");

      const formData = new FormData();

      formData.append("file", selectedFile);

      const response = await fetch(
        `${API}/api/files/upload`,
        {
          method: "POST",
          body: formData
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Upload failed");
      }

      setMessage("File uploaded successfully!");

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchFiles();

    } catch (error) {
      setMessage(error.message);
    } finally {
      setUploading(false);
    }
  };

  // VIEW FILE
  const handleView = async (key) => {
    try {
      const response = await fetch(
        `${API}/api/files/view?key=${encodeURIComponent(key)}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to open file");
      }

      window.open(
        result.url,
        "_blank",
        "noopener,noreferrer"
      );

    } catch (error) {
      setMessage(error.message);
    }
  };

  // FILE SIZE FORMAT
  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(2)} KB`;
    }

    if (bytes < 1024 * 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }

    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  };

  // STORAGE CALCULATION
  const totalStorage = files.reduce(
    (total, file) => total + Number(file.size || 0),
    0
  );

  const completedFiles = files.filter(
    file => file.replicationStatus === "COMPLETED"
  ).length;

  const pendingFiles = files.filter(
    file => file.replicationStatus === "PENDING"
  ).length;

  const failedFiles = files.filter(
    file => file.replicationStatus === "FAILED"
  ).length;

  // REPLICATION STATUS
  const getStatus = (status) => {
    if (status === "COMPLETED") {
      return (
        <span className="status completed">
          <CheckCircle size={15} />
          Replicated
        </span>
      );
    }

    if (status === "PENDING") {
      return (
        <span className="status pending">
          <Clock size={15} />
          Pending
        </span>
      );
    }

    if (status === "FAILED") {
      return (
        <span className="status failed">
          <AlertCircle size={15} />
          Failed
        </span>
      );
    }

    return (
      <span className="status unknown">
        <Clock size={15} />
        Checking
      </span>
    );
  };

  // SEARCH
  const filteredFiles = files.filter(file =>
    file.key.toLowerCase().includes(search.toLowerCase())
  );

  // DRAG AND DROP
  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);

    const file = event.dataTransfer.files[0];

    selectFile(file);
  };

  return (
    <div className="app">

      {/* SIDEBAR */}

      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>

        <div className="sidebar-brand">
          <div className="logo-icon">
            <Cloud size={25} />
          </div>

          <div>
            <h2>CloudVault</h2>
            <span>STORAGE SYSTEM</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
          >
            <X size={19} />
          </button>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav className="navigation">

          <a href="#dashboard" className="nav-item active">
            <LayoutDashboard size={19} />
            Dashboard
          </a>

          <a href="#files" className="nav-item">
            <FolderOpen size={19} />
            My Files
          </a>

          <a href="#upload" className="nav-item">
            <Upload size={19} />
            Upload Files
          </a>

        </nav>

        <div className="nav-label infrastructure-label">
          INFRASTRUCTURE
        </div>

        <div className="infrastructure-card">

          <div className="infra-icon">
            <Database size={19} />
          </div>

          <div>
            <strong>AWS S3</strong>
            <p>Cross Region Replication</p>
          </div>

          <span className="online-dot"></span>

        </div>

        <div className="sidebar-bottom">

          <ShieldCheck size={19} />

          <div>
            <strong>Secure Storage</strong>
            <p>Powered by Amazon S3</p>
          </div>

        </div>

      </aside>

      {/* MAIN AREA */}

      <main className="main-content" id="dashboard">

        {/* TOP HEADER */}

        <header className="topbar">

          <button
            className="mobile-menu"
            onClick={() => setMobileMenu(true)}
          >
            <Menu size={22} />
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> Dashboard
          </div>

          <div className="topbar-right">

            <div className="live-indicator">
              <span className="online-dot"></span>
              Cloud Connected
            </div>

            <div className="profile">
              <Cloud size={20} />
            </div>

          </div>

        </header>

        <div className="dashboard-container">

          {/* WELCOME */}

          <section className="welcome">

            <div>
              <div className="welcome-tag">
                <Zap size={14} />
                YOUR CLOUD WORKSPACE
              </div>

              <h1>
                Manage your <span>Cloud Storage.</span>
              </h1>

              <p>
                Upload, manage and securely replicate your files
                across AWS geographical regions.
              </p>
            </div>

            <button
              className="refresh"
              onClick={fetchFiles}
              disabled={loading}
            >
              <RefreshCw
                size={17}
                className={loading ? "spin" : ""}
              />
              {loading ? "Refreshing..." : "Refresh"}
            </button>

          </section>

          {/* REGION BANNER */}

          <section className="region-banner">

            <div className="region-info">

              <div className="region-icon">
                <Database size={21} />
              </div>

              <div>
                <span>SOURCE REGION</span>
                <h3>Asia Pacific (Mumbai)</h3>
                <p>Primary S3 Bucket</p>
              </div>

            </div>

            <div className="region-connection">
              <div className="connection-line"></div>
              <ArrowUpRight size={20} />
              <span>Automatic Replication</span>
            </div>

            <div className="region-info">

              <div className="region-icon destination-icon">
                <Globe size={21} />
              </div>

              <div>
                <span>DESTINATION REGION</span>
                <h3>US East (N. Virginia)</h3>
                <p>Replica S3 Bucket</p>
              </div>

            </div>

          </section>

          {/* STATISTICS */}

          <section className="stats-grid">

            <div className="stat-card">

              <div className="stat-top">
                <div className="stat-icon purple">
                  <FileText size={21} />
                </div>
                <span>Total Files</span>
              </div>

              <h2>{files.length}</h2>

              <p>Files stored in source bucket</p>

            </div>

            <div className="stat-card">

              <div className="stat-top">
                <div className="stat-icon cyan">
                  <HardDrive size={21} />
                </div>
                <span>Total Storage</span>
              </div>

              <h2>{formatSize(totalStorage)}</h2>

              <p>Total uploaded file size</p>

            </div>

            <div className="stat-card">

              <div className="stat-top">
                <div className="stat-icon green">
                  <CheckCircle size={21} />
                </div>
                <span>Replicated</span>
              </div>

              <h2>{completedFiles}</h2>

              <p>Successfully replicated files</p>

            </div>

            <div className="stat-card">

              <div className="stat-top">
                <div className="stat-icon orange">
                  <Activity size={21} />
                </div>
                <span>Pending</span>
              </div>

              <h2>{pendingFiles}</h2>

              <p>
                {failedFiles} failed replication(s)
              </p>

            </div>

          </section>

          {/* UPLOAD */}

          <section className="upload-section" id="upload">

            <div className="section-title">
              <div>
                <h2>Upload New File</h2>
                <p>Securely store your files in Amazon S3.</p>
              </div>

              <span className="secure-tag">
                <ShieldCheck size={15} />
                Secure Upload
              </span>

            </div>

            <div
              className={`upload-card ${dragging ? "drag-active" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
            >

              <div className="upload-icon">
                <Upload size={29} />
              </div>

              <h3>
                {dragging
                  ? "Drop your file here"
                  : "Drag and drop your files"}
              </h3>

              <p>
                or browse files from your computer
              </p>

              <input
                ref={fileInputRef}
                id="fileInput"
                type="file"
                onChange={(e) =>
                  selectFile(e.target.files[0] || null)
                }
              />

              {selectedFile && (

                <div className="selected-file">

                  <FileText size={19} />

                  <div>
                    <strong>{selectedFile.name}</strong>
                    <span>{formatSize(selectedFile.size)}</span>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedFile(null);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                    aria-label="Remove selected file"
                  >
                    <X size={17} />
                  </button>

                </div>

              )}

              <button
                className="upload-button"
                onClick={handleUpload}
                disabled={uploading || !selectedFile}
              >

                {uploading ? (
                  <>
                    <RefreshCw size={17} className="spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload size={17} />
                    Upload to Cloud
                  </>
                )}

              </button>

              <div className="upload-note">
                <ShieldCheck size={14} />
                Files are uploaded to your Mumbai S3 bucket.
              </div>

            </div>

          </section>

          {/* MESSAGE */}

          {message && (

            <div className="message">
              <span>{message}</span>

              <button onClick={() => setMessage("")}>
                <X size={17} />
              </button>
            </div>

          )}

          {/* FILES */}

          <section className="files-section" id="files">

            <div className="section-title files-heading">

              <div>
                <h2>Your Stored Files</h2>
                <p>
                  Monitor your files and replication progress.
                </p>
              </div>

              <div className="file-count">
                {files.length} FILES
              </div>

            </div>

            {/* SEARCH */}

            <div className="search-box">

              <Search size={18} />

              <input
                type="text"
                placeholder="Search your files..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

            </div>

            {loading ? (

              <div className="empty">
                <RefreshCw className="spin" size={30} />
                <p>Loading your cloud files...</p>
              </div>

            ) : filteredFiles.length === 0 ? (

              <div className="empty">
                <FolderOpen size={40} />

                <h3>No files found</h3>

                <p>
                  {search
                    ? "Try another search term."
                    : "Upload your first file to get started."}
                </p>
              </div>

            ) : (

              <div className="table-wrapper">

                <table>

                  <thead>
                    <tr>
                      <th>FILE NAME</th>
                      <th>FILE SIZE</th>
                      <th>REPLICATION STATUS</th>
                      <th>ACTION</th>
                    </tr>
                  </thead>

                  <tbody>

                    {filteredFiles.map((file) => (

                      <tr key={file.key}>

                        <td>
                          <div className="file-name">
                            <div className="file-icon">
                              <FileText size={19} />
                            </div>

                            <span>{file.key}</span>
                          </div>
                        </td>

                        <td>
                          {formatSize(file.size)}
                        </td>

                        <td>
                          {getStatus(file.replicationStatus)}
                        </td>

                        <td>
                          <button
                            className="view-button"
                            onClick={() => handleView(file.key)}
                          >
                            <Eye size={16} />
                            View
                          </button>
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </section>

          {/* FOOTER */}

          <footer className="footer">

            <div>
              <Cloud size={17} />
              <span>CloudVault</span>
            </div>

            <p>
              Powered by Amazon S3 Cross-Region Replication
            </p>

            <span className="footer-status">
              <span className="online-dot"></span>
              Cloud Infrastructure
            </span>

          </footer>

        </div>

      </main>

    </div>
  );
}

export default App;
