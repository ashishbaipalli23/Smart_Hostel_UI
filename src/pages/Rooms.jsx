import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Form,
  FormGroup,
  Label,
  Input,
  Alert,
  Badge
} from "reactstrap";
import { FaBed, FaPlus, FaLayerGroup, FaUserCheck, FaBuilding, FaSearch, FaCheck, FaExclamationTriangle } from "react-icons/fa";
import hostelService from "../services/hostelService";
import tenantService from "../services/tenantService";
import StatusBadge from "../components/StatusBadge";
import authService from "../services/authService";

const Rooms = () => {
  const role = authService.getUserRole();
  const isAdmin = role === "ROLE_ADMIN" || role === "ROLE_SUPER_ADMIN";

  const [hostels, setHostels] = useState([]);
  const [selectedHostel, setSelectedHostel] = useState(1);
  const [rooms, setRooms] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [addRoomModal, setAddRoomModal] = useState(false);
  const [bulkRoomModal, setBulkRoomModal] = useState(false);
  const [allocateModal, setAllocateModal] = useState(false);
  const [selectedBedInfo, setSelectedBedInfo] = useState(null);

  // Form states
  const [roomForm, setRoomForm] = useState({ roomNumber: "", capacity: 3, floor: "1st Floor", hostelId: 1 });
  const [bulkForm, setBulkForm] = useState({ hostelCode: "GWH01", startingRoomNumber: "101", numberOfRooms: 5, bedsPerRoom: 3 });
  const [allocateForm, setAllocateForm] = useState({ tenantId: "", bedId: "", checkInDate: new Date().toISOString().split("T")[0] });
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const [feedbackColor, setFeedbackColor] = useState("success");

  useEffect(() => {
    loadHostelsAndRooms();
  }, [selectedHostel]);

  const loadHostelsAndRooms = async () => {
    setLoading(true);
    try {
      const [hList, rList, tList] = await Promise.all([
        hostelService.getHostels(),
        hostelService.getRooms(selectedHostel),
        tenantService.getTenants()
      ]);
      setHostels(Array.isArray(hList) ? hList : (hList?.data || []));
      setRooms(Array.isArray(rList) ? rList : (rList?.data || []));
      setTenants(Array.isArray(tList) ? tList : (tList?.data || []));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    const res = await hostelService.createRoom({ ...roomForm, hostelId: selectedHostel });
    setFeedbackColor("success");
    setFeedbackMsg(res.msg || "Room created successfully!");
    setAddRoomModal(false);
    loadHostelsAndRooms();
  };

  const handleBulkCreateRooms = async (e) => {
    e.preventDefault();
    const res = await hostelService.bulkCreateRooms(bulkForm);
    setFeedbackColor("success");
    setFeedbackMsg(res.msg || "Bulk rooms created!");
    setBulkRoomModal(false);
    loadHostelsAndRooms();
  };

  // Find all tenants that currently hold an occupied bed across rooms
  const occupiedTenantIds = new Set();
  const occupiedTenantMap = {};
  rooms.forEach(room => {
    (room.beds || []).forEach(bed => {
      if (bed.status === "OCCUPIED" && bed.tenantId) {
        occupiedTenantIds.add(Number(bed.tenantId));
        occupiedTenantMap[Number(bed.tenantId)] = room.roomNumber;
      }
      if (bed.status === "OCCUPIED" && bed.tenantName) {
        occupiedTenantMap[bed.tenantName.toLowerCase()] = room.roomNumber;
      }
    });
  });

  const selectedTenantObj = tenants.find(t => Number(t.id) === Number(allocateForm.tenantId));
  const isSelectedTenantAlreadyAllocated = selectedTenantObj && (
    occupiedTenantIds.has(Number(selectedTenantObj.id)) ||
    Boolean(occupiedTenantMap[(selectedTenantObj.name || "").toLowerCase()]) ||
    Boolean(occupiedTenantMap[(selectedTenantObj.username || "").toLowerCase()])
  );

  const handleAllocateBed = async (e) => {
    e.preventDefault();
    if (isSelectedTenantAlreadyAllocated) {
      setFeedbackColor("danger");
      setFeedbackMsg(`Cannot allocate: ${selectedTenantObj.name} is already assigned to a room bed.`);
      return;
    }

    const currentHostelObj = hostels.find((h) => Number(h.id) === Number(selectedHostel));

    try {
      const res = await hostelService.allocateBed({
        tenantId: Number(allocateForm.tenantId),
        bedId: selectedBedInfo?.bedId,
        tenantUsername: selectedTenantObj ? (selectedTenantObj.username || selectedTenantObj.email) : "",
        bedNumber: selectedBedInfo?.bedNumber || "B1",
        hostelCode: currentHostelObj ? (currentHostelObj.code || "GWH01") : "GWH01",
        monthlyRent: 6500,
        depositAmount: 10000,
        checkInDate: allocateForm.checkInDate
      });
      setFeedbackColor("success");
      setFeedbackMsg(res.msg || res.data || "Bed allocated successfully!");
      setAllocateModal(false);
      loadHostelsAndRooms();
    } catch (err) {
      const errMsg = err.response?.data?.errorMsg || err.response?.data?.message || err.message || "Bed allocation failed.";
      setFeedbackColor("danger");
      setFeedbackMsg(errMsg);
    }
  };

  const openAllocateModal = (room, bed) => {
    if (bed.status === "OCCUPIED") return;
    const currentHostelObj = hostels.find((h) => Number(h.id) === Number(selectedHostel));
    setSelectedBedInfo({
      roomNumber: room.roomNumber,
      bedNumber: bed.bedNumber,
      bedId: bed.id,
      hostelCode: currentHostelObj ? (currentHostelObj.code || "GWH01") : "GWH01"
    });
    setAllocateForm({ tenantId: "", bedId: bed.id, checkInDate: new Date().toISOString().split("T")[0] });
    setAllocateModal(true);
  };

  return (
    <div className="p-3 p-md-4 flex-grow-1">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fw-extrabold text-white mb-1 d-flex align-items-center gap-2">
            <FaBed className="text-indigo-400" /> Room & Bed Management
          </h2>
          <p className="text-muted-custom small mb-0">
            Real-time hostel occupancy tracking, bed allocations, and room inventory.
          </p>
        </div>

        {isAdmin && (
          <div className="d-flex flex-wrap gap-2">
            <Button outline className="btn-outline-glass d-flex align-items-center gap-2" onClick={() => setBulkRoomModal(true)}>
              <FaLayerGroup size={14} /> Bulk Add Rooms
            </Button>
            <Button className="btn-indigo d-flex align-items-center gap-2" onClick={() => setAddRoomModal(true)}>
              <FaPlus size={14} /> Add Single Room
            </Button>
          </div>
        )}
      </div>

      {feedbackMsg && (
        <Alert color={feedbackColor} className={`border-0 py-2 mb-4 d-flex justify-content-between align-items-center ${feedbackColor === "danger" ? "bg-rose-900 text-rose-200" : "bg-emerald-900 text-emerald-200"}`}>
          <span>{feedbackMsg}</span>
          <Button close onClick={() => setFeedbackMsg("")} />
        </Alert>
      )}

      {/* Hostel Selector Pills */}
      <div className="glass-panel p-3 mb-4">
        <div className="d-flex align-items-center gap-3 overflow-auto">
          <span className="text-muted-custom small fw-semibold text-nowrap">Select Hostel Property:</span>
          {hostels.map((h) => (
            <Button
              key={h.id}
              size="sm"
              className={`rounded-pill px-3 py-1.5 transition-all text-nowrap ${
                selectedHostel === h.id ? "btn-indigo" : "btn-outline-glass"
              }`}
              onClick={() => setSelectedHostel(h.id)}
            >
              <FaBuilding className="me-1.5" /> {h.name} ({h.occupiedBeds || 0}/{h.totalBeds || 10} Beds)
            </Button>
          ))}
        </div>
      </div>

      {/* Rooms & Bed Grid */}
      <Row className="g-4">
        {rooms.map((room) => (
          <Col key={room.id} md="6" xl="4">
            <div className="glass-panel p-4 h-100 position-relative">
              <div className="d-flex justify-content-between align-items-center mb-3 border-bottom border-secondary pb-2">
                <div>
                  <h5 className="fw-bold text-white mb-0">Room {room.roomNumber}</h5>
                  <span className="text-muted-custom small">{room.floor || "1st Floor"}</span>
                </div>
                <StatusBadge status={room.status} />
              </div>

              {/* Bed Occupancy Matrix Cards */}
              <div className="mb-3">
                <span className="text-muted-custom small fw-semibold d-block mb-2">
                  Bed Occupancy Matrix ({(room.beds || []).filter(b => b.status === "OCCUPIED").length}/{room.capacity || 2}):
                </span>
                <div className="d-flex flex-wrap gap-2">
                  {(room.beds || []).map((bed) => (
                    <div
                      key={bed.id}
                      className={`bed-item ${(bed.status || "AVAILABLE").toLowerCase()}`}
                      title={bed.status === "OCCUPIED" ? `Occupied by: ${bed.tenantName || "Tenant"}` : "Click to allocate bed"}
                      onClick={() => openAllocateModal(room, bed)}
                    >
                      {bed.bedNumber}
                    </div>
                  ))}
                </div>
              </div>

              {/* Bed Detail List */}
              <div className="p-2.5 rounded-3" style={{ background: "rgba(255,255,255,0.02)" }}>
                {(room.beds || []).map((bed) => (
                  <div key={bed.id} className="d-flex justify-content-between align-items-center py-1 border-bottom border-secondary" style={{ fontSize: "0.8rem" }}>
                    <span className="text-light fw-medium">Bed {bed.bedNumber}</span>
                    {bed.status === "OCCUPIED" ? (
                      <span className="text-rose-400 fw-semibold">{bed.tenantName || "Assigned Resident"}</span>
                    ) : bed.status === "MAINTENANCE" ? (
                      <span className="text-amber-400 fw-semibold">Under Repair</span>
                    ) : (
                      <span
                        className="text-emerald-400 fw-semibold cursor-pointer"
                        style={{ cursor: "pointer" }}
                        onClick={() => openAllocateModal(room, bed)}
                      >
                        + Vacant (Allocate)
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </Col>
        ))}
      </Row>

      {/* Add Single Room Modal */}
      <Modal isOpen={addRoomModal} toggle={() => setAddRoomModal(!addRoomModal)} contentClassName="modal-content-dark">
        <ModalHeader toggle={() => setAddRoomModal(false)} className="modal-header-dark text-white fw-bold">
          Create New Room
        </ModalHeader>
        <Form onSubmit={handleCreateRoom}>
          <ModalBody>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Room Number</Label>
              <Input
                type="text"
                placeholder="e.g. A-104"
                className="form-input-dark"
                required
                value={roomForm.roomNumber}
                onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })}
              />
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Capacity (Number of Beds)</Label>
              <Input
                type="select"
                className="form-select-dark"
                value={roomForm.capacity}
                onChange={(e) => setRoomForm({ ...roomForm, capacity: e.target.value })}
              >
                <option value={1}>1 Bed (Single Sharing)</option>
                <option value={2}>2 Beds (Double Sharing)</option>
                <option value={3}>3 Beds (Triple Sharing)</option>
                <option value={4}>4 Beds (Four Sharing)</option>
              </Input>
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Floor</Label>
              <Input
                type="text"
                placeholder="e.g. 2nd Floor"
                className="form-input-dark"
                value={roomForm.floor}
                onChange={(e) => setRoomForm({ ...roomForm, floor: e.target.value })}
              />
            </FormGroup>
          </ModalBody>
          <ModalFooter className="modal-footer-dark">
            <Button color="secondary" onClick={() => setAddRoomModal(false)}>Cancel</Button>
            <Button className="btn-indigo" type="submit">Create Room</Button>
          </ModalFooter>
        </Form>
      </Modal>

      {/* Bulk Add Rooms Modal */}
      <Modal isOpen={bulkRoomModal} toggle={() => setBulkRoomModal(!bulkRoomModal)} contentClassName="modal-content-dark">
        <ModalHeader toggle={() => setBulkRoomModal(false)} className="modal-header-dark text-white fw-bold">
          Bulk Create Rooms
        </ModalHeader>
        <Form onSubmit={handleBulkCreateRooms}>
          <ModalBody>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Hostel Code</Label>
              <Input
                type="text"
                className="form-input-dark"
                value={bulkForm.hostelCode}
                onChange={(e) => setBulkForm({ ...bulkForm, hostelCode: e.target.value })}
              />
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Starting Room Number</Label>
              <Input
                type="text"
                placeholder="101"
                className="form-input-dark"
                value={bulkForm.startingRoomNumber}
                onChange={(e) => setBulkForm({ ...bulkForm, startingRoomNumber: e.target.value })}
              />
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Number of Rooms to Create</Label>
              <Input
                type="number"
                className="form-input-dark"
                value={bulkForm.numberOfRooms}
                onChange={(e) => setBulkForm({ ...bulkForm, numberOfRooms: e.target.value })}
              />
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Beds per Room</Label>
              <Input
                type="number"
                className="form-input-dark"
                value={bulkForm.bedsPerRoom}
                onChange={(e) => setBulkForm({ ...bulkForm, bedsPerRoom: e.target.value })}
              />
            </FormGroup>
          </ModalBody>
          <ModalFooter className="modal-footer-dark">
            <Button color="secondary" onClick={() => setBulkRoomModal(false)}>Cancel</Button>
            <Button className="btn-emerald" type="submit">Generate Rooms</Button>
          </ModalFooter>
        </Form>
      </Modal>

      {/* Allocate Bed Modal */}
      <Modal isOpen={allocateModal} toggle={() => setAllocateModal(!allocateModal)} contentClassName="modal-content-dark">
        <ModalHeader toggle={() => setAllocateModal(false)} className="modal-header-dark text-white fw-bold">
          Assign Bed ({selectedBedInfo?.roomNumber} - Bed {selectedBedInfo?.bedNumber})
        </ModalHeader>
        <Form onSubmit={handleAllocateBed}>
          <ModalBody>
            {isSelectedTenantAlreadyAllocated && (
              <Alert color="danger" className="bg-rose-900 border-0 text-rose-200 py-2 mb-3 small d-flex align-items-center gap-2">
                <FaExclamationTriangle size={16} />
                <span>
                  <strong>Validation Warning:</strong> {selectedTenantObj.name} is already allocated to Room {occupiedTenantMap[Number(selectedTenantObj.id)] || occupiedTenantMap[(selectedTenantObj.name || "").toLowerCase()] || "an active bed"}. Double allocation across multiple rooms is disabled.
                </span>
              </Alert>
            )}

            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Select Tenant</Label>
              <Input
                type="select"
                className="form-select-dark"
                required
                value={allocateForm.tenantId}
                onChange={(e) => setAllocateForm({ ...allocateForm, tenantId: e.target.value })}
              >
                <option value="">-- Choose Tenant --</option>
                {tenants.map((t) => {
                  const isAllocated = occupiedTenantIds.has(Number(t.id)) ||
                    Boolean(occupiedTenantMap[(t.name || "").toLowerCase()]) ||
                    Boolean(occupiedTenantMap[(t.username || "").toLowerCase()]);
                  const allocRoom = occupiedTenantMap[Number(t.id)] || occupiedTenantMap[(t.name || "").toLowerCase()];

                  return (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.username || t.email}) {isAllocated ? `⚠️ [Allocated: Room ${allocRoom || "Active"}]` : ""}
                    </option>
                  );
                })}
              </Input>
            </FormGroup>
            <FormGroup className="mb-3">
              <Label className="text-muted-custom small">Check-in Date</Label>
              <Input
                type="date"
                className="form-input-dark"
                value={allocateForm.checkInDate}
                onChange={(e) => setAllocateForm({ ...allocateForm, checkInDate: e.target.value })}
              />
            </FormGroup>
          </ModalBody>
          <ModalFooter className="modal-footer-dark">
            <Button color="secondary" onClick={() => setAllocateModal(false)}>Cancel</Button>
            <Button className="btn-indigo" type="submit" disabled={isSelectedTenantAlreadyAllocated}>
              Confirm Allocation
            </Button>
          </ModalFooter>
        </Form>
      </Modal>
    </div>
  );
};

export default Rooms;
