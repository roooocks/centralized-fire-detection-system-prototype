import { useRef, useState, type ChangeEvent, type PointerEvent as ReactPointerEvent } from "react";
import { Crosshair, Pencil, Plus, Upload } from "lucide-react";
import useMonitoring from "../../hooks/useMonitoring";
import MapStage from "./MapStage";
import SensorDetailPanel from "./SensorDetailPanel";

type AddDraft = {
  sensorIdHint: string;
  x: number;
  y: number;
  description: string;
};

export default function MapViewport() {
  const {
    floors,
    sensors,
    selectedFloorId,
    isAuthenticated,
    createSensor,
    removeSensor,
    saveSensorPosition,
    setFloorImage,
    updateSensorDescription,
    updateSensorPosition,
  } = useMonitoring();
  const floor = floors.find((item) => item.id === selectedFloorId) ?? floors[0];
  const floorSensors = floor ? sensors.filter((sensor) => sensor.floorId === floor.id) : [];
  const [selectedSensorId, setSelectedSensorId] = useState<number | null>(floorSensors[0]?.id ?? null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [descriptionDraft, setDescriptionDraft] = useState("");
  const [draggingSensorId, setDraggingSensorId] = useState<number | null>(null);
  const [addDraft, setAddDraft] = useState<AddDraft | null>(null);
  const [showSensorCreateDialog, setShowSensorCreateDialog] = useState(false);
  const [newSensorId, setNewSensorId] = useState("");
  const [newSensorDescription, setNewSensorDescription] = useState("");
  const [isCreatingSensor, setIsCreatingSensor] = useState(false);
  const [createSensorError, setCreateSensorError] = useState("");
  const [positionSaveError, setPositionSaveError] = useState("");
  const [isSavingSensorDescription, setIsSavingSensorDescription] = useState(false);
  const [isDeletingSensor, setIsDeletingSensor] = useState(false);
  const [sensorMutationError, setSensorMutationError] = useState("");
  const [isUploadingFloorImage, setIsUploadingFloorImage] = useState(false);
  const [floorImageUploadError, setFloorImageUploadError] = useState("");
  const latestDraggedPosition = useRef<{ sensorId: number; x: number; y: number } | null>(null);

  const selectedSensor =
    floorSensors.find((sensor) => sensor.id === selectedSensorId) ?? floorSensors[0] ?? null;

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!floor) {
      return;
    }

    setIsUploadingFloorImage(true);
    setFloorImageUploadError("");

    const imageUrl = URL.createObjectURL(file);
    const saved = await setFloorImage(floor.id, file, imageUrl);

    setIsUploadingFloorImage(false);
    event.target.value = "";

    if (!saved) {
      URL.revokeObjectURL(imageUrl);
      setFloorImageUploadError("도면 이미지 저장에 실패했습니다.");
    }
  };

  const handleMarkerPointerDown = (
    event: ReactPointerEvent<HTMLButtonElement>,
    sensorId: number,
  ) => {
    if (!isAuthenticated || !isEditMode) {
      return;
    }

    event.preventDefault();
    setPositionSaveError("");
    latestDraggedPosition.current = null;
    setDraggingSensorId(sensorId);
  };

  const handleDragToPercent = (sensorId: number, x: number, y: number) => {
    latestDraggedPosition.current = { sensorId, x, y };
    updateSensorPosition(sensorId, x, y);
  };

  const handleDragEnd = async () => {
    const draggedPosition = latestDraggedPosition.current;

    latestDraggedPosition.current = null;
    setDraggingSensorId(null);

    if (!draggedPosition) {
      return;
    }

    const saved = await saveSensorPosition(
      draggedPosition.sensorId,
      draggedPosition.x,
      draggedPosition.y,
    );

    if (!saved) {
      setPositionSaveError("감지기 위치 저장에 실패했습니다.");
    }
  };

  const handleCreateSensorFromDialog = async () => {
    if (!floor || isCreatingSensor) {
      return;
    }

    if (!newSensorId.trim() || !newSensorDescription.trim()) {
      setCreateSensorError("감지기 ID와 위치 이름을 입력해주세요.");
      return;
    }

    setIsCreatingSensor(true);
    setCreateSensorError("");

    const createdSensor = await createSensor({
      sensorId: newSensorId,
      description: newSensorDescription,
      floorId: floor.id,
      x: 50,
      y: 50,
    });

    setIsCreatingSensor(false);

    if (!createdSensor) {
      setCreateSensorError("감지기 추가에 실패했습니다.");
      return;
    }

    setSelectedSensorId(createdSensor.id);
    setNewSensorId("");
    setNewSensorDescription("");
    setShowSensorCreateDialog(false);
  };

  const handleCreateSensorFromMapDraft = async () => {
    if (!floor || !addDraft || isCreatingSensor) {
      return;
    }

    if (!addDraft.description.trim()) {
      return;
    }

    setIsCreatingSensor(true);

    const createdSensor = await createSensor({
      sensorId: addDraft.sensorIdHint,
      description: addDraft.description,
      floorId: floor.id,
      x: addDraft.x,
      y: addDraft.y,
    });

    setIsCreatingSensor(false);

    if (!createdSensor) {
      return;
    }

    setSelectedSensorId(createdSensor.id);
    setAddDraft(null);
  };

  const handleSaveSensorDescription = async () => {
    if (!selectedSensor || isSavingSensorDescription) {
      return;
    }

    const nextDescription = descriptionDraft.trim() || selectedSensor.description;

    setIsSavingSensorDescription(true);
    setSensorMutationError("");

    const saved = await updateSensorDescription(selectedSensor.id, nextDescription);

    setIsSavingSensorDescription(false);

    if (!saved) {
      setSensorMutationError("감지기 위치 이름 저장에 실패했습니다.");
      return;
    }

    setIsEditingName(false);
  };

  const handleDeleteSensor = async () => {
    if (!selectedSensor || isDeletingSensor) {
      return;
    }

    setIsDeletingSensor(true);
    setSensorMutationError("");

    const deleted = await removeSensor(selectedSensor.id);

    setIsDeletingSensor(false);

    if (!deleted) {
      setSensorMutationError("감지기 삭제에 실패했습니다.");
      return;
    }

    setSelectedSensorId(null);
    setIsEditingName(false);
    setDescriptionDraft("");
  };

  if (!floor) {
    return (
      <section className="flex h-full min-h-[760px] items-center justify-center border border-[var(--line-strong)] bg-[var(--panel)]">
        <div className="max-w-sm text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--text-dim)]">
            층 개요
          </p>
          <h3 className="mt-2 text-xl font-semibold text-[var(--text-main)]">
            등록된 층이 없습니다
          </h3>
          <p className="mt-3 text-sm leading-6 text-[var(--text-dim)]">
            사이드바의 층 추가 버튼으로 첫 층을 등록하면 도면과 감지기 정보를 관리할 수 있습니다.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="grid h-full min-h-[760px] grid-cols-[minmax(0,1fr)_320px] gap-5">
      <div className="flex min-h-0 flex-col border border-[var(--line-strong)] bg-[var(--panel)]">
        <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-dim)]">층 개요</p>
            <h3 className="mt-1 text-xl font-semibold text-[var(--text-main)]">{floor.name}</h3>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!isAuthenticated}
              onClick={() => {
                setNewSensorId("");
                setNewSensorDescription("");
                setCreateSensorError("");
                setShowSensorCreateDialog(true);
              }}
              className="flex items-center gap-2 border border-[var(--status-alert)] bg-[rgba(225,79,61,0.9)] px-3 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:border-[var(--line)] disabled:bg-[var(--panel-2)] disabled:text-[var(--text-dim)]"
            >
              <Plus className="h-4 w-4" />
              감지기 추가
            </button>

            <button
              type="button"
              disabled={!isAuthenticated}
              onClick={() => {
                setIsEditMode((current) => !current);
                setAddDraft(null);
                setDraggingSensorId(null);
              }}
              className={`flex items-center gap-2 border px-3 py-2 text-sm font-semibold ${
                isEditMode
                  ? "border-[var(--status-suspect)] bg-[rgba(245,158,11,0.18)] text-[var(--status-suspect)]"
                  : "border-[var(--status-alert)] bg-[rgba(225,79,61,0.9)] text-white"
              } disabled:cursor-not-allowed disabled:border-[var(--line)] disabled:bg-[var(--panel-2)] disabled:text-[var(--text-dim)]`}
            >
              <Pencil className="h-4 w-4" />
              {isEditMode ? "편집 종료" : "감지기 편집"}
            </button>

            <label
              className={`flex items-center gap-2 border px-3 py-2 text-sm font-semibold ${
                isAuthenticated && !isUploadingFloorImage
                  ? "cursor-pointer border-[var(--status-alert)] bg-[rgba(225,79,61,0.9)] text-white"
                  : "cursor-not-allowed border-[var(--line)] bg-[var(--panel-2)] text-[var(--text-dim)]"
              }`}
            >
              <Upload className="h-4 w-4" />
              {isUploadingFloorImage ? "업로드 중" : "도면 업로드"}
              <input
                type="file"
                accept="image/*"
                onChange={(event) => {
                  void handleImageUpload(event);
                }}
                className="hidden"
                disabled={!isAuthenticated || isUploadingFloorImage}
              />
            </label>
          </div>
        </div>

        <div className="relative flex-1 p-5">
          <div className="pointer-events-none absolute left-10 right-10 top-10 z-20 flex items-center justify-between">
            {isEditMode && isAuthenticated ? (
              <div className="flex items-center gap-2 border border-[rgba(77,102,68,0.8)] bg-[rgba(101,132,87,0.92)] px-4 py-2 text-sm font-semibold text-white">
                <Crosshair className="h-4 w-4" />
                도면 위를 클릭해 감지기를 추가하고, 드래그로 위치를 이동합니다.
              </div>
            ) : (
              <div />
            )}
            {positionSaveError ? (
              <p className="border border-[rgba(225,79,61,0.75)] bg-[rgba(19,26,34,0.92)] px-4 py-2 text-sm font-semibold text-[var(--status-alert)]">
                {positionSaveError}
              </p>
            ) : null}
            {floorImageUploadError ? (
              <p className="border border-[rgba(225,79,61,0.75)] bg-[rgba(19,26,34,0.92)] px-4 py-2 text-sm font-semibold text-[var(--status-alert)]">
                {floorImageUploadError}
              </p>
            ) : null}
          </div>

          <MapStage
            floorName={floor.name}
            imageSrc={floor.image}
            sensors={floorSensors}
            selectedSensorId={selectedSensor?.id ?? null}
            isEditMode={isEditMode}
            isAuthenticated={isAuthenticated}
            draggingSensorId={draggingSensorId}
            onSelectSensor={(sensorId) => {
              setSelectedSensorId(sensorId);
              setIsEditingName(false);
              setSensorMutationError("");
            }}
            onMarkerPointerDown={handleMarkerPointerDown}
            onDragToPercent={handleDragToPercent}
            onDragEnd={() => {
              void handleDragEnd();
            }}
            onStageClick={(x, y) => {
              if (addDraft) {
                return;
              }

              setAddDraft({
                sensorIdHint: `임시-${String(Date.now()).slice(-4)}`,
                x,
                y,
                description: `${floor.name} 감지기`,
              });
            }}
          />

          {addDraft ? (
            <div className="absolute left-1/2 top-1/2 z-30 w-[420px] -translate-x-1/2 -translate-y-1/2 border border-[var(--line-strong)] bg-[rgba(245,247,249,0.98)] text-[#101820] shadow-[0_20px_45px_rgba(0,0,0,0.38)]">
              <div className="border-b border-[#c5ccd3] px-5 py-4">
                <h4 className="text-lg font-semibold">감지기 추가</h4>
              </div>
              <div className="space-y-3 px-5 py-4">
                <div className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-2">
                  <span className="font-medium">감지기 ID</span>
                  <div className="border border-[#c5ccd3] bg-white px-3 py-2">{addDraft.sensorIdHint}</div>
                </div>
                <div className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-2">
                  <span className="font-medium">층수</span>
                  <div className="border border-[#c5ccd3] bg-[#d7dbe0] px-3 py-2">{floor.name}</div>
                </div>
                <div className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-2">
                  <span className="font-medium">위치 이름</span>
                  <input
                    value={addDraft.description}
                    onChange={(event) =>
                      setAddDraft((current) =>
                        current ? { ...current, description: event.target.value } : current,
                      )
                    }
                    className="border border-[#c5ccd3] bg-white px-3 py-2 outline-none focus:border-[#46607b]"
                  />
                </div>
                <div className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-2">
                  <span className="font-medium">좌표</span>
                  <div className="border border-[#c5ccd3] bg-white px-3 py-2">
                    X {addDraft.x.toFixed(2)} / Y {addDraft.y.toFixed(2)}
                  </div>
                </div>
              </div>
              <div className="flex justify-center gap-4 px-5 pb-5 pt-1">
                <button
                  type="button"
                  disabled={isCreatingSensor}
                  onClick={() => {
                    void handleCreateSensorFromMapDraft();
                  }}
                  className="flex items-center gap-2 border border-[#2a7f44] bg-[#18923b] px-4 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                  {isCreatingSensor ? "추가 중" : "추가"}
                </button>
                <button
                  type="button"
                  onClick={() => setAddDraft(null)}
                  className="border border-[#862132] bg-[#991b2f] px-4 py-2 font-semibold text-white"
                >
                  취소
                </button>
              </div>
            </div>
          ) : null}

        </div>
      </div>

      {showSensorCreateDialog ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(0,0,0,0.38)] px-4">
          <div className="w-full max-w-[440px] rounded-lg border border-[#222] bg-[#f4f4f4] px-8 py-5 text-[#101820] shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
            <h4 className="text-center text-base font-semibold">감지기 추가하기</h4>

            <div className="mt-5 space-y-0">
              <div className="grid grid-cols-[92px_minmax(0,1fr)] items-center">
                <label htmlFor="new-sensor-id" className="pr-3 text-right text-sm font-medium">
                  ID :
                </label>
                <input
                  id="new-sensor-id"
                  value={newSensorId}
                  onChange={(event) => {
                    setCreateSensorError("");
                    setNewSensorId(event.target.value);
                  }}
                  placeholder="힌트) ABC123"
                  disabled={isCreatingSensor}
                  className="h-9 border border-[#555] bg-white px-3 text-sm outline-none focus:border-[#1f4f7a]"
                />
              </div>

              <div className="grid grid-cols-[92px_minmax(0,1fr)] items-center">
                <span className="pr-3 text-right text-sm font-medium">층수 :</span>
                <div className="flex h-9 items-center border-x border-[#555] border-b border-[#555] bg-[#b7b7b7] px-3 text-sm">
                  {floor.name}
                </div>
              </div>

              <div className="grid grid-cols-[92px_minmax(0,1fr)] items-center">
                <label
                  htmlFor="new-sensor-description"
                  className="pr-3 text-right text-sm font-medium"
                >
                  위치 이름 :
                </label>
                <input
                  id="new-sensor-description"
                  value={newSensorDescription}
                  onChange={(event) => {
                    setCreateSensorError("");
                    setNewSensorDescription(event.target.value);
                  }}
                  placeholder="입력하기"
                  disabled={isCreatingSensor}
                  className="h-9 border-x border-b border-[#555] bg-white px-3 text-sm outline-none focus:border-[#1f4f7a]"
                />
              </div>
            </div>

            {createSensorError ? (
              <p className="mt-3 text-center text-sm font-semibold text-[#9b0028]">
                {createSensorError}
              </p>
            ) : null}

            <div className="mt-4 flex justify-center gap-14">
              <button
                type="button"
                disabled={isCreatingSensor || !newSensorId.trim() || !newSensorDescription.trim()}
                onClick={() => {
                  void handleCreateSensorFromDialog();
                }}
                className="border border-[#006b18] bg-[#008c1f] px-3 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isCreatingSensor ? "추가 중" : "추가하기"}
              </button>
              <button
                type="button"
                disabled={isCreatingSensor}
                onClick={() => {
                  setCreateSensorError("");
                  setShowSensorCreateDialog(false);
                }}
                className="border border-[#7d001e] bg-[#9b0028] px-3 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                취소하기
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <aside className="flex flex-col gap-4">
        <div className="border border-[var(--line-strong)] bg-[var(--panel)]">
          <div className="border-b border-[var(--line)] px-4 py-3">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-dim)]">층별 현황</p>
          </div>
          <div className="grid grid-cols-2 gap-3 p-4">
            {[
              { label: "설치 수", value: floorSensors.length },
              { label: "화재", value: floorSensors.filter((item) => item.status === "alert").length },
              { label: "정상", value: floorSensors.filter((item) => item.status === "active").length },
              { label: "주의", value: floorSensors.filter((item) => item.status === "suspect").length },
              { label: "오프라인", value: floorSensors.filter((item) => item.status === "disconnect").length },
            ].map((item) => (
              <div key={item.label} className="border border-[var(--line)] bg-[var(--panel-2)] px-3 py-3">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--text-dim)]">
                  {item.label}
                </p>
                <p className="mt-2 text-2xl font-semibold text-[var(--text-main)]">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <SensorDetailPanel
          sensor={selectedSensor}
          isAuthenticated={isAuthenticated}
          isEditingName={isEditingName}
          isSavingDescription={isSavingSensorDescription}
          isDeleting={isDeletingSensor}
          errorMessage={sensorMutationError}
          descriptionDraft={descriptionDraft}
          onDescriptionChange={(value) => {
            setSensorMutationError("");
            setDescriptionDraft(value);
          }}
          onToggleEditing={() => {
            if (!selectedSensor) {
              return;
            }

            setSensorMutationError("");
            setDescriptionDraft(selectedSensor.description);
            setIsEditingName(true);
          }}
          onSaveDescription={() => {
            void handleSaveSensorDescription();
          }}
          onDelete={() => {
            void handleDeleteSensor();
          }}
        />
      </aside>
    </section>
  );
}
