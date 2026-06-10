import { Link, useParams, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import {
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  Star,
  Lock,
  CheckCircle2,
  Circle,
  Rocket,
  Puzzle,
  Grid3X3,
  Music,
  User,
  Zap,
  Target
} from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import {
  getSectionById,
  getChallengesBySectionId,
  getItemsByChallengeId,
  BEHAVIOR_CONFIG,
  type BehaviorType
} from "@/data/mock";

const behaviorIcons = {
  maze: Puzzle,
  pixel: Grid3X3,
  music: Music,
  pose: User,
};

export default function StudentSectionPage() {
  const params = useParams<{ id: string }>();
  const searchString = useSearch();
  const classroomId = new URLSearchParams(searchString).get('classroom') || '1';
  const [expandedChallenge, setExpandedChallenge] = useState<string | null>(null);

  const section = getSectionById(params.id || '1');
  const challenges = getChallengesBySectionId(params.id || '1');

  if (!section) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-foreground">Materi tidak ditemukan</p>
      </div>
    );
  }

  const config = BEHAVIOR_CONFIG[section.behaviorType as BehaviorType];
  const Icon = behaviorIcons[section.behaviorType as BehaviorType];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-md">
              <Rocket className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">Apollo <span className="text-primary">Junior</span></span>
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <UserMenu />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-20 pb-8 px-4">
        <div className="container mx-auto max-w-4xl space-y-6">
          {/* Back Button + Title */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-3"
          >
            <Link href={`/student/classroom/${classroomId}`}>
              <Button variant="ghost" size="icon" className="shrink-0 mt-0.5" data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-foreground">{section.title}</h1>
              <p className="text-muted-foreground">Pilih tantangan untuk memulai</p>
            </div>
          </motion.div>

          {/* Section Info Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
          >
            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className={`w-16 h-16 rounded-xl ${config.color} flex items-center justify-center flex-shrink-0`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-start gap-2 mb-2">
                      <h2 className="text-xl font-bold text-foreground">{section.title}</h2>
                      <Badge variant="outline" className={config.lightColor}>
                        {config.label}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground mb-3">{section.description}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>{challenges.length} paket tantangan</span>
                      <span>•</span>
                      <span className="capitalize">{section.difficulty || 'mudah'}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Challenges */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-4"
          >
            <h2 className="text-lg font-semibold text-foreground">Tantangan</h2>

            {challenges.map((challenge, index) => {
              const isUnlocked = index === 0 || challenges[index - 1]?.completedCount === challenges[index - 1]?.itemCount;
              const isCompleted = challenge.completedCount === challenge.itemCount;
              const isInProgress = challenge.completedCount > 0 && challenge.completedCount < challenge.itemCount;
              const completionPercent = (challenge.completedCount / challenge.itemCount) * 100;
              const isExpanded = expandedChallenge === challenge.id;
              const items = getItemsByChallengeId(challenge.id);
              const BehaviorIcon = behaviorIcons[items[0]?.behaviorType as BehaviorType] || Puzzle;

              return (
                <motion.div
                  key={challenge.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + index * 0.1 }}
                >
                  <Card
                    className={`transition-all bg-card border-border ${isUnlocked
                        ? 'hover-elevate'
                        : 'opacity-60'
                      }`}
                    data-testid={`card-challenge-${challenge.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        {/* Header Row - Clickable for expand/collapse */}
                        <button
                          onClick={() => setExpandedChallenge(isExpanded ? null : challenge.id)}
                          className="w-full text-left hover:opacity-75 transition-opacity disabled:cursor-not-allowed"
                          disabled={!isUnlocked}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                              <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 font-semibold text-sm ${isCompleted
                                  ? 'bg-emerald-500 text-white'
                                  : isInProgress
                                    ? 'bg-primary/20 text-primary'
                                    : isUnlocked
                                      ? 'bg-muted text-muted-foreground'
                                      : 'bg-muted/50 text-muted-foreground'
                                }`}>
                                {isCompleted ? (
                                  <CheckCircle2 className="w-6 h-6" />
                                ) : !isUnlocked ? (
                                  <Lock className="w-5 h-5" />
                                ) : (
                                  index + 1
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <h3 className="font-semibold text-foreground">{challenge.name}</h3>
                                  <Badge variant="outline" className={`text-xs capitalize ${
                                    challenge.difficulty === 'mudah' ? 'border-emerald-200 text-emerald-700 dark:border-emerald-800 dark:text-emerald-400' :
                                    challenge.difficulty === 'sedang' ? 'border-amber-200 text-amber-700 dark:border-amber-800 dark:text-amber-400' :
                                    'border-red-200 text-red-700 dark:border-red-800 dark:text-red-400'
                                  }`}>
                                    {challenge.difficulty}
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground">Paket {index + 1} • {challenge.itemCount} item</p>
                              </div>
                            </div>
                            {isUnlocked && (
                              <div className="flex items-center gap-2">
                                {isExpanded ? (
                                  <ChevronDown className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-1" />
                                ) : (
                                  <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-1" />
                                )}
                              </div>
                            )}
                          </div>
                        </button>

                        {/* Progress Bar */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="text-muted-foreground">Progress</span>
                            <span className="font-semibold text-foreground">{challenge.completedCount}/{challenge.itemCount}</span>
                          </div>
                          <Progress value={completionPercent} className="h-2" />
                        </div>

                        {/* Stars Row */}
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1.5">
                            <Zap className="w-4 h-4 text-amber-500" />
                            <span className="text-xs font-semibold text-foreground">75 XP</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: challenge.itemCount }).map((_, i) => (
                              <div
                                key={i}
                                className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${i < challenge.completedCount
                                    ? 'bg-amber-100 dark:bg-amber-900/50'
                                    : 'bg-muted'
                                  }`}
                              >
                                {i < challenge.completedCount ? (
                                  <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                                ) : (
                                  <Circle className="w-2 h-2 text-muted-foreground/50" />
                                )}
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Status Badge */}
                        {isCompleted && (
                          <div className="flex items-center gap-2">
                            <Badge variant="default" className="gap-1 bg-emerald-600 hover:bg-emerald-700">
                              <CheckCircle2 className="w-3 h-3" />
                              Selesai
                            </Badge>
                          </div>
                        )}
                        {isInProgress && !isCompleted && (
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="gap-1">
                              <Target className="w-3 h-3" />
                              Sedang Dikerjakan
                            </Badge>
                          </div>
                        )}
                        {!isUnlocked && (
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="gap-1 text-muted-foreground">
                              <Lock className="w-3 h-3" />
                              Terkunci
                            </Badge>
                          </div>
                        )}

                        {/* Expandable Items Section */}
                        {isExpanded && isUnlocked && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="pt-3 border-t border-border/50 space-y-2"
                          >
                            <p className="text-xs font-semibold text-muted-foreground">Item dalam paket:</p>
                            {items.map((item, itemIndex) => (
                              <Link key={item.id} href={`/student/play/${challenge.id}`}>
                                <div className="p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer">
                                  <div className="flex items-start gap-3">
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${ item.isCompleted
                                        ? 'bg-emerald-100 dark:bg-emerald-900/30'
                                        : 'bg-primary/10'
                                      }`}>
                                      {item.isCompleted ? (
                                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                      ) : (
                                        <BehaviorIcon className="w-4 h-4 text-primary" />
                                      )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-medium text-foreground">{item.name}</p>
                                      <div className="flex items-center gap-2 mt-1">
                                        <span className="text-xs text-muted-foreground">{item.xpReward} XP</span>
                                        {item.isCompleted && (
                                          <div className="flex items-center gap-0.5">
                                            {Array.from({ length: item.stars }).map((_, i) => (
                                              <Star key={i} className="w-3 h-3 text-amber-500 fill-amber-500" />
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </Link>
                            ))}
                            {items.length > 0 && (
                              <Link href={`/student/play/${challenge.id}`}>
                                <Button className="w-full mt-3 gap-2" size="sm" variant="default">
                                  Mulai Paket
                                  <ChevronRight className="w-4 h-4" />
                                </Button>
                              </Link>
                            )}
                          </motion.div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}

            {challenges.length === 0 && (
              <Card className="bg-card border-border">
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">Belum ada tantangan</p>
                </CardContent>
              </Card>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
