import { useEffect, useState } from "react"
import { call } from "./api"

export default function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user") || "null"))
  const [isLogin, setIsLogin] = useState(true)
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "employee"
  })
  const [list, setList] = useState([])
  const [leaves, setLeaves] = useState([])
  const [allLeaves, setAllLeaves] = useState([])
  const [allAtt, setAllAtt] = useState([])
  const [users, setUsers] = useState([])
  const [leave, setLeave] = useState({
    fromDate: "",
    toDate: "",
    reason: ""
  })
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year, setYear] = useState(new Date().getFullYear())
  const [repUser, setRepUser] = useState("")
  const [report, setReport] = useState(null)
  const [msg, setMsg] = useState("")

  function loadMine() {
    let q = "/attendance/my?"
    if (from) {
      q += "from=" + from + "&"
    }
    if (to) {
      q += "to=" + to
    }
    call(q).then((d) => {
      setList(d.attendance || [])
    })
    call("/leave/my").then((d) => {
      setLeaves(d.leaves || [])
    })
  }

  function loadAdmin() {
    let q = "/attendance/all?"
    if (from) {
      q += "from=" + from + "&"
    }
    if (to) {
      q += "to=" + to
    }
    call(q).then((d) => {
      setAllAtt(d.attendance || [])
    })
    call("/leave/all").then((d) => {
      setAllLeaves(d.leaves || [])
    })
    call("/auth/users").then((d) => {
      setUsers(d.users || [])
    })
  }

  function loadReport() {
    let q = "/attendance/report?month=" + month + "&year=" + year
    if (user.role === "admin" && repUser) {
      q += "&userId=" + repUser
    }
    call(q).then((d) => {
      setReport(d)
    })
  }

  useEffect(() => {
    if (!user) {
      return
    }
    if (user.role === "admin") {
      loadAdmin()
    } else {
      loadMine()
    }
    loadReport()
  }, [user])

  async function submit(e) {
    e.preventDefault()
    let d
    if (isLogin) {
      d = await call("/auth/login", "POST", {
        email: form.email,
        password: form.password
      })
    } else {
      d = await call("/auth/register", "POST", form)
    }
    if (!d.success) {
      setMsg(d.message)
      return
    }
    if (isLogin) {
      localStorage.setItem("token", d.token)
      localStorage.setItem("user", JSON.stringify(d.user))
      setUser(d.user)
    } else {
      setMsg("Registered. Now login.")
      setIsLogin(true)
    }
  }

  async function act(path, method = "POST", body) {
    const d = await call(path, method, body)
    setMsg(d.message || "")
    if (user.role === "admin") {
      loadAdmin()
    } else {
      loadMine()
    }
    loadReport()
  }

  function logout() {
    localStorage.clear()
    setUser(null)
  }

  function day(d) {
    if (!d) {
      return "-"
    }
    const parts = String(d).slice(0, 10).split("-")
    return parts[2] + "/" + parts[1] + "/" + parts[0]
  }

  function time(d) {
    if (!d) {
      return "-"
    }
    const t = String(d).slice(11, 16)
    if (!t) {
      return "-"
    }
    const parts = t.split(":")
    let h = Number(parts[0])
    const m = parts[1]
    const ampm = h >= 12 ? "PM" : "AM"
    h = h % 12 || 12
    return String(h).padStart(2, "0") + ":" + m + " " + ampm
  }

  function dateTime(d) {
    if (!d) {
      return "-"
    }
    return day(d) + ", " + time(d)
  }

  if (!user) {
    return (
      <div>
        <nav className="nav">
          <b>Attendance System</b>
        </nav>
        <div className="auth">
          <h2>{isLogin ? "Login" : "Register"}</h2>
          <p>{isLogin ? "Login to continue" : "Create your account"}</p>
          <form onSubmit={submit}>
            {!isLogin && (
              <input
                placeholder="Name"
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            )}
            <input
              placeholder="Email"
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="Password"
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
            {!isLogin && (
              <select onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="employee">Employee</option>
                <option value="admin">Admin</option>
              </select>
            )}
            <button>{isLogin ? "Login" : "Register"}</button>
          </form>
          <p className="msg">{msg}</p>
          <a onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? "Create account" : "Already have account? Login"}
          </a>
        </div>
      </div>
    )
  }

  return (
    <div>
      <nav className="nav">
        <b>Attendance System</b>
        <div className="nav-right">
          <span>
            {user.name} ({user.role})
          </span>
          <button className="light" onClick={logout}>
            Logout
          </button>
        </div>
      </nav>

      <div className="box">
        <p className="msg">{msg}</p>

        {user.role === "employee" && (
          <section className="card">
            <h3>Attendance</h3>
            <button className="green" onClick={() => act("/attendance/check-in")}>
              Check In
            </button>
            <button onClick={() => act("/attendance/check-out")}>
              Check Out
            </button>

            <h3 className="mt">Apply Leave</h3>
            <div className="row">
              <input
                type="date"
                onChange={(e) => setLeave({ ...leave, fromDate: e.target.value })}
              />
              <input
                type="date"
                onChange={(e) => setLeave({ ...leave, toDate: e.target.value })}
              />
            </div>
            <input
              placeholder="Reason"
              onChange={(e) => setLeave({ ...leave, reason: e.target.value })}
            />
            <button onClick={() => act("/leave/apply", "POST", leave)}>
              Apply
            </button>

            <h3 className="mt">My Leaves</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>From</th>
                    <th>To</th>
                    <th>Reason</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map((l) => (
                    <tr key={l.id}>
                      <td>{day(l.from_date)}</td>
                      <td>{day(l.to_date)}</td>
                      <td>{l.reason}</td>
                      <td>
                        <span className={"badge " + l.status}>{l.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section className="card">
          <h3>Date Filter</h3>
          <div className="row">
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <button
            onClick={() => {
              if (user.role === "admin") {
                loadAdmin()
              } else {
                loadMine()
              }
            }}
          >
            Filter
          </button>
          <button
            className="light"
            onClick={() => {
              setFrom("")
              setTo("")
              if (user.role === "admin") {
                loadAdmin()
              } else {
                loadMine()
              }
            }}
          >
            Clear
          </button>

          <h3 className="mt">{user.role === "admin" ? "All Attendance" : "My Attendance"}</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {user.role === "admin" && <th>Employee</th>}
                  <th>Date</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Hours</th>
                </tr>
              </thead>
              <tbody>
                {(user.role === "admin" ? allAtt : list).map((a) => (
                  <tr key={a.id}>
                    {user.role === "admin" && <td>{a.name}</td>}
                    <td>{day(a.date)}</td>
                    <td>{dateTime(a.check_in)}</td>
                    <td>{dateTime(a.check_out)}</td>
                    <td>{a.working_hours || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {user.role === "admin" && (
          <section className="card">
            <h3>Leave Requests</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {allLeaves.map((l) => (
                    <tr key={l.id}>
                      <td>{l.name}</td>
                      <td>{day(l.from_date)}</td>
                      <td>{day(l.to_date)}</td>
                      <td>{l.reason}</td>
                      <td>
                        <span className={"badge " + l.status}>{l.status}</span>
                      </td>
                      <td>
                        <button
                          className="green"
                          onClick={() => act("/leave/" + l.id, "PUT", { status: "approved" })}
                        >
                          Approve
                        </button>
                        <button
                          className="red"
                          onClick={() => act("/leave/" + l.id, "PUT", { status: "rejected" })}
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section className="card">
          <h3>Monthly Report</h3>
          <div className="row">
            <input
              type="number"
              min="1"
              max="12"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            />
            <input type="number" value={year} onChange={(e) => setYear(e.target.value)} />
            {user.role === "admin" && (
              <select value={repUser} onChange={(e) => setRepUser(e.target.value)}>
                <option value="">Select employee</option>
                {users
                  .filter((u) => u.role === "employee")
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
              </select>
            )}
          </div>
          <button onClick={loadReport}>Get Report</button>
          {report && report.success && (
            <div className="stats">
              <div>
                <b>
                  {report.presentDays}/{report.daysInMonth}
                </b>
                <span>Days present</span>
              </div>
              <div>
                <b>{report.totalHours}</b>
                <span>Total hours</span>
              </div>
              <div>
                <b>{report.percentage}%</b>
                <span>Attendance</span>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
