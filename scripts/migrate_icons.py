from pathlib import Path
import os
import re

ROOT = Path("D:/bob_wellness/praani")

FILES = [
    "components/breathing/BreatheQuickStartRow.tsx",
    "components/yoga/PoseIllustration.tsx",
    "components/breathing/BreathingExercise.tsx",
    "components/yoga/YogaMorningPlan.tsx",
    "screens/Profile/index.tsx",
    "screens/ListenDownloadsScreen.tsx",
    "components/yoga/SessionHeaderButton.tsx",
    "components/yoga/PoseIllustration.web.tsx",
    "components/listen/ListenTransportControls.tsx",
    "components/yoga/YogaTodayCard.tsx",
    "screens/BreathingScreen.tsx",
    "screens/YogaJourneyDetailScreen.tsx",
    "components/breathing/BreatheProgramCard.tsx",
    "components/DownloadButton.tsx",
    "components/breathing/BreatheTechniquePortraitCard.tsx",
    "components/listen/ListenEssentialsSection.tsx",
    "screens/ListenPlayerScreen.tsx",
    "components/breathing/BreatheMorningPlan.tsx",
    "screens/Completed/index.tsx",
    "screens/Stats/index.tsx",
    "components/listen/ListenFavoriteButton.tsx",
    "screens/BreathingTechniqueDetailScreen.tsx",
    "components/breathing/BreatheBrowseRow.tsx",
    "screens/YogaCourseDetailScreen.tsx",
    "components/listen/ListenPlayButton.tsx",
    "components/listen/ExtendedLibrarySection.tsx",
    "components/yoga/YogaEveningCard.tsx",
    "components/yoga/YogaStreakBar.tsx",
    "components/listen/ListenShortcutChip.tsx",
    "screens/GuidedSessionScreen.tsx",
    "components/FavouriteButton.tsx",
    "components/yoga/SessionTransportControls.tsx",
    "screens/BreathingSessionScreen.tsx",
    "components/breathing/BreatheHowItWorks.tsx",
    "components/listen/ListenPackItemRow.tsx",
    "components/yoga/YogaQuickStartRow.tsx",
]

for rel in FILES:
    fp = ROOT / rel
    if not fp.exists():
        continue
    s = fp.read_text(encoding="utf-8")
    if "@expo/vector-icons" not in s and "Ionicons" not in s and "MaterialIcons" not in s and "AntDesign" not in s:
        continue

    s = re.sub(r"^.*from '@expo/vector-icons'.*\n", "", s, flags=re.M)
    s = s.replace("<Ionicons", "<Icon").replace("<MaterialIcons", "<Icon").replace("<AntDesign", "<Icon")
    s = s.replace("ComponentProps<typeof Ionicons>", "ComponentProps<typeof Icon>")

    if "/components/ui/Icon" not in s:
        relpath = Path(os.path.relpath(ROOT / "components/ui/Icon", fp.parent)).as_posix()
        import_line = f"import {{ Icon }} from '{relpath}'\n"
        imports = list(re.finditer(r"^import .*\n", s, flags=re.M))
        if imports:
            idx = imports[-1].end()
            s = s[:idx] + import_line + s[idx:]
        else:
            s = import_line + s

    fp.write_text(s, encoding="utf-8")

print("done")

