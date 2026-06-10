import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion } from "framer-motion";
import { useState } from "react";
import {
  Puzzle,
  Grid3X3,
  User,
  Plus,
  Search,
  Lock,
  Globe,
} from "lucide-react";
import {
  MOCK_SECTIONS,
  BEHAVIOR_CONFIG,
  type BehaviorType,
  type Section,
  getLevelLabel,
  type GradeLevel,
} from "@/data/mock";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type SelectableBehaviorType = Extract<BehaviorType, "maze" | "pixel" | "pose">;

const behaviorIcons = {
  maze: Puzzle,
  pixel: Grid3X3,
  pose: User,
} satisfies Record<SelectableBehaviorType, any>;

interface TambahModulDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddSection: (section: Section, isNew: boolean) => void;
}

export function TambahModulDialog({
  open,
  onOpenChange,
  onAddSection,
}: TambahModulDialogProps) {
  const [activeTab, setActiveTab] = useState("official");
  const [searchOfficial, setSearchOfficial] = useState("");
  const [selectedSections, setSelectedSections] = useState<string[]>([]);
  const [newSectionForm, setNewSectionForm] = useState({
    title: "",
    description: "",
    level: 4 as GradeLevel,
    behaviorType: "maze" as SelectableBehaviorType,
    difficulty: "easy" as "easy" | "medium" | "hard",
  });

  const officialSections = MOCK_SECTIONS.filter(
    (s) =>
      s.type === "official" &&
      s.behaviorType !== "music" &&
      !selectedSections.includes(s.id),
  );
  const filteredOfficial = officialSections.filter(
    (s) =>
      s.title.toLowerCase().includes(searchOfficial.toLowerCase()) ||
      s.description.toLowerCase().includes(searchOfficial.toLowerCase()),
  );

  const handleAddOfficial = () => {
    selectedSections.forEach((sectionId) => {
      const section = MOCK_SECTIONS.find((s) => s.id === sectionId);
      if (section) {
        onAddSection(section, false);
      }
    });
    setSelectedSections([]);
    onOpenChange(false);
  };

  const handleCreatePersonal = () => {
    if (!newSectionForm.title.trim()) return;

    const newSection: Section = {
      id: `personal-${Date.now()}`,
      title: newSectionForm.title,
      description: newSectionForm.description,
      type: "personal",
      behaviorType: newSectionForm.behaviorType,
      behaviors: [newSectionForm.behaviorType],
      level: newSectionForm.level,
      challengeCount: 0,
      difficulty: newSectionForm.difficulty,
      isPinned: false,
      lessons: [],
    };

    onAddSection(newSection, true);
    setNewSectionForm({
      title: "",
      description: "",
      level: 4 as GradeLevel,
      behaviorType: "maze",
      difficulty: "easy",
    });
    onOpenChange(false);
  };
  const PreviewIcon = behaviorIcons[newSectionForm.behaviorType];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-2xl">Tambah Modul ke Kelas</DialogTitle>
          <DialogDescription>
            Pilih modul resmi Apollo atau buat modul personal untuk kelas Anda
          </DialogDescription>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="official" className="gap-2">
              <Globe className="w-4 h-4" />
              Modul Resmi
            </TabsTrigger>
            <TabsTrigger value="personal" className="gap-2">
              <Lock className="w-4 h-4" />
              Buat Baru
            </TabsTrigger>
          </TabsList>

          {/* MODUL RESMI TAB */}
          <TabsContent
            value="official"
            className="flex-1 flex flex-col space-y-4 overflow-hidden">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari modul..."
                className="pl-8"
                value={searchOfficial}
                onChange={(e) => setSearchOfficial(e.target.value)}
              />
            </div>

            <ScrollArea className="flex-1">
              <div className="space-y-3 pr-4">
                {filteredOfficial.length > 0 ? (
                  filteredOfficial.map((section) => {
                    const Icon = behaviorIcons[section.behaviorType as SelectableBehaviorType];
                    const config = BEHAVIOR_CONFIG[section.behaviorType as SelectableBehaviorType];
                    const isSelected = selectedSections.includes(section.id);

                    return (
                      <motion.div
                        key={section.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}>
                        <Card
                          className={`cursor-pointer transition-all ${
                            isSelected
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/50"
                          }`}
                          onClick={() => {
                            setSelectedSections((prev) =>
                              prev.includes(section.id)
                                ? prev.filter((id) => id !== section.id)
                                : [...prev, section.id],
                            );
                          }}>
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <div
                                className={`w-10 h-10 rounded-lg ${config.color} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                                <Icon className="w-5 h-5 text-white" />
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-semibold">
                                    {section.title}
                                  </h4>
                                  <Badge
                                    variant="outline"
                                    className={config.lightColor}>
                                    {config.label}
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    {section.difficulty === "easy"
                                      ? "Mudah"
                                      : section.difficulty === "medium"
                                        ? "Sedang"
                                        : "Sulit"}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground mb-2">
                                  {section.description}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {section.challengeCount} tantangan •{" "}
                                  {getLevelLabel(section.level)}
                                </p>
                              </div>
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {}}
                                className="w-5 h-5 rounded border-gray-300 text-primary cursor-pointer"
                              />
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    Tidak ada modul yang cocok
                  </div>
                )}
              </div>
            </ScrollArea>

            <Button
              onClick={handleAddOfficial}
              disabled={selectedSections.length === 0}
              className="w-full gap-2">
              <Plus className="w-4 h-4" />
              Tambah{" "}
              {selectedSections.length > 0 ? selectedSections.length : ""} Modul
            </Button>
          </TabsContent>

          {/* BUAT BARU TAB */}
          <TabsContent
            value="personal"
            className="flex-1 space-y-4 overflow-y-auto">
            <div className="space-y-4">
              {/* Title */}
              <div>
                <label className="text-sm font-medium text-foreground block mb-2">
                  Judul Modul
                </label>
                <Input
                  placeholder="Contoh: Pixel Art Kelas 4A"
                  value={newSectionForm.title}
                  onChange={(e) =>
                    setNewSectionForm((prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                />
              </div>

              {/* Description */}
              <div>
                <label className="text-sm font-medium text-foreground block mb-2">
                  Deskripsi
                </label>
                <Input
                  placeholder="Jelaskan tujuan modul ini..."
                  value={newSectionForm.description}
                  onChange={(e) =>
                    setNewSectionForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                />
              </div>

              {/* Level */}
              <div>
                <label className="text-sm font-medium text-foreground block mb-2">
                  Level
                </label>
                <Select
                  value={String(newSectionForm.level)}
                  onValueChange={(value) =>
                    setNewSectionForm((prev) => ({
                      ...prev,
                      level: Number(value) as GradeLevel,
                    }))
                  }>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih Level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>SD</SelectLabel>
                      {[1, 2, 3, 4, 5, 6].map((l) => (
                        <SelectItem key={l} value={String(l)}>
                          Level {l} — Kelas {l}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                    <SelectGroup>
                      <SelectLabel>SMP</SelectLabel>
                      {[7, 8, 9].map((l) => (
                        <SelectItem key={l} value={String(l)}>
                          Level {l} — Kelas {l}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                    <SelectGroup>
                      <SelectLabel>SMA</SelectLabel>
                      {[10, 11, 12].map((l) => (
                        <SelectItem key={l} value={String(l)}>
                          Level {l} — Kelas {l}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              {/* Behavior Type */}
              <div>
                <label className="text-sm font-medium text-foreground block mb-2">
                  Tipe Behavior
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["maze", "pixel", "pose"] as const).map((type) => {
                    const Icon = behaviorIcons[type];
                    const config = BEHAVIOR_CONFIG[type];
                    return (
                      <button
                        key={type}
                        onClick={() =>
                          setNewSectionForm((prev) => ({
                            ...prev,
                            behaviorType: type,
                          }))
                        }
                        className={`p-3 rounded-lg border-2 transition-all flex items-center gap-2 ${
                          newSectionForm.behaviorType === type
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50"
                        }`}>
                        <Icon className="w-4 h-4" />
                        <span className="text-sm font-medium">
                          {config.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Difficulty */}
              <div>
                <label className="text-sm font-medium text-foreground block mb-2">
                  Tingkat Kesulitan
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["easy", "medium", "hard"] as const).map((level) => (
                    <button
                      key={level}
                      onClick={() =>
                        setNewSectionForm((prev) => ({
                          ...prev,
                          difficulty: level,
                        }))
                      }
                      className={`p-2.5 rounded-lg border-2 transition-all text-sm font-medium ${
                        newSectionForm.difficulty === level
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}>
                      {level === "easy"
                        ? "Mudah"
                        : level === "medium"
                          ? "Sedang"
                          : "Sulit"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview */}
              {newSectionForm.title && (
                <Card className="bg-muted/50 border-border">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Preview</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-lg ${
                          BEHAVIOR_CONFIG[newSectionForm.behaviorType].color
                        } flex items-center justify-center`}>
                        <PreviewIcon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">
                          {newSectionForm.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {newSectionForm.description || "Tanpa deskripsi"}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Button
                onClick={handleCreatePersonal}
                disabled={!newSectionForm.title.trim()}
                className="w-full gap-2">
                <Plus className="w-4 h-4" />
                Buat Modul Baru
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
