// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class AppLocalizationsEn extends AppLocalizations {
  AppLocalizationsEn([String locale = 'en']) : super(locale);

  @override
  String get appTitle => 'StrivIQ';

  @override
  String get languageCodeEN => 'EN';

  @override
  String get languageCodeES => 'ES';

  @override
  String get splashTagline => 'Train smarter. Run stronger.';

  @override
  String get welcomeTitle => 'Welcome to StrivIQ';

  @override
  String get welcomeSubtitle =>
      'Your personal running coach. Build a plan tailored to your goals, fitness level, and schedule.';

  @override
  String get welcomeFeature1 => 'Personalized training plans';

  @override
  String get welcomeFeature2 => 'AI-powered progression';

  @override
  String get welcomeFeature3 => 'Flexible scheduling';

  @override
  String get createAccount => 'Create Account';

  @override
  String get logIn => 'Log In';

  @override
  String get logInTitle => 'Welcome back';

  @override
  String get logInSubtitle => 'Log in to continue your training.';

  @override
  String get emailLabel => 'Email';

  @override
  String get emailHint => 'you@example.com';

  @override
  String get passwordLabel => 'Password';

  @override
  String get passwordHint => 'Enter your password';

  @override
  String get forgotPassword => 'Forgot password?';

  @override
  String get dontHaveAccount => 'Don\'t have an account? Sign up';

  @override
  String get signUpTitle => 'Create your account';

  @override
  String get signUpSubtitle =>
      'Start building your personalized training plan.';

  @override
  String get passwordHintSignUp => 'At least 6 characters';

  @override
  String get confirmPasswordLabel => 'Confirm Password';

  @override
  String get confirmPasswordHint => 'Re-enter your password';

  @override
  String get alreadyHaveAccount => 'Already have an account? Log in';

  @override
  String get forgotPasswordTitle => 'Forgot password?';

  @override
  String get forgotPasswordSubtitle =>
      'Enter your email and we\'ll send you a reset link.';

  @override
  String get sendResetLink => 'Send Reset Link';

  @override
  String get backToLogIn => 'Back to Log In';

  @override
  String get resetPasswordTitle => 'Set New Password';

  @override
  String get resetPasswordNewPasswordLabel => 'New password';

  @override
  String get resetPasswordConfirmPasswordLabel => 'Confirm new password';

  @override
  String get resetPasswordButton => 'Update Password';

  @override
  String get resetPasswordUpdating => 'Updating...';

  @override
  String get authLoadingSignUp => 'Creating account...';

  @override
  String get authLoadingLogIn => 'Logging in...';

  @override
  String get authLoadingResetPassword => 'Sending reset link...';

  @override
  String get authLoadingSignOut => 'Signing out...';

  @override
  String get authLoadingDeleteAccount => 'Deleting account...';

  @override
  String get authLoadingGoogleSignIn => 'Opening Google...';

  @override
  String get continueWithGoogle => 'Continue with Google';

  @override
  String get continueWithApple => 'Continue with Apple';

  @override
  String get authLoadingAppleSignIn => 'Opening Apple...';

  @override
  String get authSuccessCheckEmailForConfirmation =>
      'Check your email to confirm your account.';

  @override
  String get authSuccessPasswordResetSent =>
      'Password reset email sent. Check your inbox.';

  @override
  String get authErrorGeneric => 'Something went wrong. Please try again.';

  @override
  String get authErrorInvalidCredentials => 'Incorrect email or password.';

  @override
  String get authErrorEmailAlreadyRegistered =>
      'An account with this email already exists.';

  @override
  String get authErrorWeakPassword =>
      'Password is too weak. Use at least 6 characters.';

  @override
  String get authErrorInvalidEmail => 'Enter a valid email address.';

  @override
  String get authErrorEmailNotConfirmed =>
      'Confirm your email before logging in.';

  @override
  String get authErrorTooManyRequests =>
      'Too many attempts. Please wait and try again.';

  @override
  String get authErrorNetwork =>
      'Network error. Check your connection and try again.';

  @override
  String get authErrorNotConfigured =>
      'Authentication is not configured for this build.';

  @override
  String get authValidationEmailRequired => 'Enter your email.';

  @override
  String get authValidationPasswordRequired => 'Enter your password.';

  @override
  String get authValidationPasswordTooShort => 'Use at least 6 characters.';

  @override
  String get authValidationConfirmPasswordRequired => 'Confirm your password.';

  @override
  String get authValidationPasswordMismatch => 'Passwords do not match.';

  @override
  String get accountSetupTitle => 'Account Setup';

  @override
  String get accountSetupSubtitle => 'Help us personalize your experience.';

  @override
  String get preferredUnits => 'Preferred Units';

  @override
  String get accountSetupShortDistanceUnits => 'Elevation';

  @override
  String get unitKm => 'km';

  @override
  String get unitMi => 'mi';

  @override
  String get unitM => 'm';

  @override
  String get unitFt => 'ft';

  @override
  String get genderLabel => 'Gender';

  @override
  String get genderMale => 'Male';

  @override
  String get genderFemale => 'Female';

  @override
  String get genderOther => 'Other';

  @override
  String get dateOfBirthLabel => 'Date of Birth';

  @override
  String get dateOfBirthHint => 'DD / MM / YYYY';

  @override
  String get continueButton => 'Continue';

  @override
  String get saveChangesButton => 'Save Changes';

  @override
  String get setGoalButton => 'Set Goal';

  @override
  String get settingsAcceptChanges => 'Accept Changes';

  @override
  String get settingsReviewChangesTitle => 'Review Changes';

  @override
  String get settingsViewPlan => 'View Plan';

  @override
  String settingsReviewChangesSubtitle(String flowLabel) {
    return 'Review your $flowLabel details and training preferences before applying them.';
  }

  @override
  String get homeReady => 'Your plan is ready!';

  @override
  String get homeComingSoon => 'Home screen coming soon.';

  @override
  String onboardingStep(int step, int total) {
    return '$step / $total';
  }

  @override
  String get onboardingIntroTitle => 'Let\'s build your plan';

  @override
  String get onboardingIntroSubtitle =>
      'Answer a few questions so we can create a training plan personalized to you. It takes about 3 minutes.';

  @override
  String get onboardingIntroFeature1 => 'Your race goal and timeline';

  @override
  String get onboardingIntroFeature2 => 'Fitness level and experience';

  @override
  String get onboardingIntroFeature3 => 'Schedule and preferences';

  @override
  String get onboardingIntroFooter =>
      '9 short sections · You can edit answers later';

  @override
  String get letsGo => 'Let\'s Go';

  @override
  String get onboardingStravaConnectTitle => 'Connect Strava';

  @override
  String get onboardingStravaConnectSubtitle =>
      'Import your recent running activity to prefill your fitness profile.';

  @override
  String get onboardingStravaConnectPrimary => 'Connect Strava';

  @override
  String get onboardingStravaConnectSecondary =>
      'I don\'t use Strava — I\'ll answer a few questions';

  @override
  String get onboardingStravaAttributionTitle => 'Powered by Strava';

  @override
  String get onboardingStravaAttributionSubtitle =>
      'We only use your recent running data to estimate your training starting point.';

  @override
  String get onboardingStravaPoweredBy => 'Powered by Strava';

  @override
  String get onboardingStravaAnalysisTitle => 'Strava analysis ready';

  @override
  String get onboardingStravaAnalysisSubtitle =>
      'We reviewed your recent running data. Next, confirm the race target we\'ll use for your plan.';

  @override
  String get onboardingStravaAnalysisProfileLabel => 'Strava profile';

  @override
  String get onboardingStravaAnalysisProfileReady => 'Strava data ready';

  @override
  String get onboardingStravaAnalysisProfileReadyBody =>
      'We\'ll build your plan from your actual running history. Your goal, schedule, and health details add the context Strava cannot know.';

  @override
  String get onboardingStravaAnalysisNoRuns => 'No running activities found';

  @override
  String get onboardingStravaAnalysisNoRunsBody =>
      'We couldn\'t find a usable run in this Strava account yet. Add a run or continue with manual fitness details.';

  @override
  String onboardingStravaAnalysisWindow(
    String fromDate,
    String throughDate,
    int runCount,
  ) {
    return '$fromDate - $throughDate · $runCount runs';
  }

  @override
  String get onboardingStravaAnalysisNoDataWindow =>
      'No analysis window available';

  @override
  String get onboardingStravaAnalysisTrainingBaseSection => 'Training Base';

  @override
  String get onboardingStravaAnalysisEnduranceSection => 'Endurance';

  @override
  String get onboardingStravaAnalysisSpeedSection => 'Speed / Pace Zones';

  @override
  String get onboardingStravaAnalysisTerrainSection => 'Terrain';

  @override
  String get onboardingStravaAnalysisRecoverySection => 'Recovery / Guardrails';

  @override
  String get onboardingStravaAnalysisRaceTargetSection => 'Race Target';

  @override
  String get onboardingStravaAnalysisPlanFocusSection => 'Plan Focus';

  @override
  String get onboardingStravaAnalysisNoUsefulDataTitle =>
      'Manual fitness details';

  @override
  String get onboardingStravaAnalysisNoUsefulDataBody =>
      'Answer a few fitness questions so we can build your starting point.';

  @override
  String get onboardingStravaAnalysisNoSectionData =>
      'No data available for this section.';

  @override
  String get onboardingStravaAnalysisNoGuardrails =>
      'No extra recovery limits detected.';

  @override
  String get onboardingStravaAnalysisNoRaceTarget =>
      'Manual race details needed.';

  @override
  String onboardingStravaAnalysisEvidenceValue(String value, String date) {
    return '$value · $date';
  }

  @override
  String onboardingStravaAnalysisPaceRange(
    String minPace,
    String maxPace,
    String unit,
  ) {
    return '$minPace-$maxPace $unit';
  }

  @override
  String onboardingStravaAnalysisPaceSingle(String pace, String unit) {
    return '$pace $unit';
  }

  @override
  String onboardingStravaAnalysisPerWeekValue(String value, String unit) {
    return '$value $unit/week';
  }

  @override
  String onboardingStravaAnalysisRunsPerWeekValue(String value) {
    return '$value runs/week';
  }

  @override
  String onboardingStravaAnalysisDaysValue(int days) {
    return '$days days';
  }

  @override
  String onboardingStravaAnalysisRaceTargetValue(
    String time,
    String confidence,
  ) {
    return '$time · $confidence';
  }

  @override
  String onboardingStravaAnalysisRaceTargetStretch(String time) {
    return 'Stretch: $time';
  }

  @override
  String get onboardingStravaAnalysisMetricWeeklyVolume => 'Weekly volume';

  @override
  String get onboardingStravaAnalysisMetricRunsPerWeek => 'Runs per week';

  @override
  String get onboardingStravaAnalysisMetricLongRun => 'Longest recent run';

  @override
  String get onboardingStravaAnalysisMetricLongestLayoff => 'Longest layoff';

  @override
  String get onboardingStravaAnalysisMetricHardPace => 'Hard pace marker';

  @override
  String get onboardingStravaAnalysisMetricEasyPace => 'Easy pace marker';

  @override
  String get onboardingStravaAnalysisMetricThresholdPace =>
      'Threshold pace marker';

  @override
  String get onboardingStravaAnalysisMetricRaceReference =>
      'Race target reference';

  @override
  String get onboardingStravaAnalysisMetricTrainingSignal => 'Training signal';

  @override
  String get onboardingStravaAnalysisPaceZoneRecovery => 'Recovery';

  @override
  String get onboardingStravaAnalysisPaceZoneEasy => 'Easy';

  @override
  String get onboardingStravaAnalysisPaceZoneLongRun => 'Long run';

  @override
  String get onboardingStravaAnalysisPaceZoneSteady => 'Steady';

  @override
  String get onboardingStravaAnalysisPaceZoneTempo => 'Tempo';

  @override
  String get onboardingStravaAnalysisPaceZoneThreshold => 'Threshold';

  @override
  String get onboardingStravaAnalysisPaceZoneRace => 'Race pace';

  @override
  String get onboardingStravaAnalysisPaceZoneIntervals => 'Intervals';

  @override
  String get onboardingStravaAnalysisPaceZoneStrides => 'Strides';

  @override
  String get onboardingStravaAnalysisGuardrailLoadSpikeTitle =>
      'Recent load spike';

  @override
  String get onboardingStravaAnalysisGuardrailLoadSpikeBody =>
      'Keep recovery days easy and frequent while the plan ramps up.';

  @override
  String get onboardingStravaAnalysisGuardrailDetrainingTitle =>
      'Consistency first';

  @override
  String get onboardingStravaAnalysisGuardrailDetrainingBody =>
      'Build steady frequency before adding much intensity.';

  @override
  String get onboardingStravaAnalysisGuardrailLongLayoffTitle =>
      'Recent layoff';

  @override
  String get onboardingStravaAnalysisGuardrailLongLayoffBody =>
      'Increase volume gradually over the next block.';

  @override
  String get onboardingStravaAnalysisGuardrailSparseDataTitle =>
      'Sparse recent data';

  @override
  String get onboardingStravaAnalysisGuardrailSparseDataBody =>
      'Use effort cues when pace guidance is uncertain.';

  @override
  String get onboardingStravaAnalysisGuardrailPaceUncertaintyTitle =>
      'Pace uncertainty';

  @override
  String get onboardingStravaAnalysisGuardrailPaceUncertaintyBody =>
      'Treat pace ranges as flexible until more runs support them.';

  @override
  String get onboardingStravaAnalysisGuardrailDataCollectionTitle =>
      'More data needed';

  @override
  String get onboardingStravaAnalysisGuardrailDataCollectionBody =>
      'Collect more consistent run data before relying on intensity targets.';

  @override
  String get onboardingStravaAnalysisGuardrailFallbackTitle =>
      'Recovery caution';

  @override
  String get onboardingStravaAnalysisGuardrailFallbackBody =>
      'Use conservative recovery until we have clearer trends.';

  @override
  String get onboardingStravaAnalysisPlanFocusDataCollection =>
      'Collect more consistent runs before using Strava for target setting.';

  @override
  String get onboardingStravaAnalysisPlanFocusRecoveryConsistency =>
      'Lead with consistency and recovery before increasing training load.';

  @override
  String get onboardingStravaAnalysisPlanFocusThresholdEndurance =>
      'Build threshold strength while growing long-run endurance gradually.';

  @override
  String get onboardingStravaAnalysisPlanFocusEnduranceSpeed =>
      'Balance endurance consistency with controlled speed development.';

  @override
  String get onboardingStravaAnalysisPlanFocusFallback =>
      'Build a steady base while we refine your plan signals.';

  @override
  String get onboardingStravaAnalysisUseAction => 'Use Strava Analysis';

  @override
  String get onboardingStravaAnalysisManualContinueAction =>
      'Continue With Manual Details';

  @override
  String get onboardingStravaAnalysisManualAction =>
      'Use Manual Fitness Instead';

  @override
  String get onboardingStravaAnalysisDisconnectAction => 'Disconnect Strava';

  @override
  String get onboardingStravaAnalysisDisconnectError =>
      'We couldn\'t disconnect Strava right now. Try again or continue with manual details.';

  @override
  String get onboardingStravaConnectError =>
      'We couldn\'t connect to Strava right now. Try again or continue without Strava.';

  @override
  String get onboardingStravaConnectDeniedError =>
      'Strava connection was canceled. You can try again or continue manually.';

  @override
  String get onboardingStravaConnectMissingScopeError =>
      'Strava access was missing required permissions. Please allow all requested permissions.';

  @override
  String get onboardingStravaConnectAuthRequiredError =>
      'You need to be signed in to connect Strava.';

  @override
  String get onboardingStravaConnectMissingClientIdError =>
      'This build is missing Strava configuration.';

  @override
  String get onboardingStravaConnectStateError =>
      'We couldn\'t verify the Strava callback. Please try connecting again.';

  @override
  String get goalTitle => 'What\'s your goal?';

  @override
  String get goalSubtitle =>
      'Tell us what you\'re training for and what outcome you want.';

  @override
  String get goalRaceLabel => 'Goal race';

  @override
  String get race5K => '5K';

  @override
  String get race10K => '10K';

  @override
  String get raceHalfMarathon => 'Half Marathon';

  @override
  String get raceMarathon => 'Marathon';

  @override
  String get raceOther => 'Other';

  @override
  String get raceCustomDistance => 'Custom distance';

  @override
  String get raceHasDateLabel => 'Do you have a race date?';

  @override
  String get yes => 'Yes';

  @override
  String get no => 'No';

  @override
  String get notSure => 'Not sure';

  @override
  String get raceDateLabel => 'Race date';

  @override
  String get tapToSetDate => 'DD / MM / YYYY';

  @override
  String get tapToSetTime => 'Tap to set time';

  @override
  String get timePickerHours => 'h';

  @override
  String get timePickerMinutes => 'min';

  @override
  String get timePickerSeconds => 'sec';

  @override
  String get confirm => 'Confirm';

  @override
  String get fitnessTitle => 'Current Fitness';

  @override
  String get fitnessSubtitle =>
      'Help us understand where you\'re starting from.';

  @override
  String get runningExperienceLabel => 'Running experience';

  @override
  String get experienceBrandNew => 'Brand new';

  @override
  String get experienceBrandNewSub => 'Never really run before';

  @override
  String get experienceBeginner => 'Beginner';

  @override
  String get experienceBeginnerSub => 'Some running, no consistent plan';

  @override
  String get experienceIntermediate => 'Intermediate';

  @override
  String get experienceIntermediateSub => 'Run regularly, some race experience';

  @override
  String get experienceExperienced => 'Experienced';

  @override
  String get experienceExperiencedSub => 'Structured training, multiple races';

  @override
  String get canRun10MinLabel =>
      'Can you currently run continuously for 10 minutes?';

  @override
  String get optionalBenchmark => 'Optional benchmark';

  @override
  String get optionalBadge => 'optional';

  @override
  String get currentRunDaysLabel => 'Current running days per week';

  @override
  String get weeklyVolumeLabel => 'Average weekly volume';

  @override
  String get longestRunLabel => 'Longest recent run';

  @override
  String get longestRunNone => 'I haven\'t done one';

  @override
  String get longestRunLessThan5km => 'Less than 5 km';

  @override
  String get longestRunLessThan3mi => 'Less than 3 mi';

  @override
  String get benchmarkKmRun => '1-km run time';

  @override
  String get benchmarkKmWalk => '1-km walk time';

  @override
  String get benchmarkMiRun => '1-mile run time';

  @override
  String get benchmarkMiWalk => '1-mile walk time';

  @override
  String get benchmark5K => '5K time';

  @override
  String get benchmark10K => '10K time';

  @override
  String get benchmarkHalfMarathon => 'Half marathon time';

  @override
  String get benchmarkSkipForNow => 'Skip for now';

  @override
  String benchmarkSelectedLabel(String benchmark) {
    return 'Your $benchmark';
  }

  @override
  String get canCompleteGoalLabel =>
      'Can you currently complete your goal distance?';

  @override
  String get raceDistanceBeforeLabel =>
      'Have you done this race distance before?';

  @override
  String get raceDistanceNever => 'Never';

  @override
  String get raceDistanceOnce => 'Once';

  @override
  String get raceDistance2to3 => '2-3';

  @override
  String get raceDistance4plus => '4+';

  @override
  String get yourBenchmarkTime => 'Your benchmark time';

  @override
  String get scheduleTitle => 'Your Schedule';

  @override
  String get settingsNewGoalScheduleSection => 'Schedule';

  @override
  String get scheduleSubtitle => 'Tell us when you can realistically train.';

  @override
  String get scheduleStartDateLabel => 'Plan start date';

  @override
  String get scheduleStartDate => 'Pick start date';

  @override
  String get scheduleStartDateToday => 'Today';

  @override
  String get scheduleStartDateTomorrow => 'Tomorrow';

  @override
  String get scheduleStartDateNextMonday => 'Next Monday';

  @override
  String scheduleStartDateLateWeekWarning(String startDate) {
    return 'Plans can’t start on the selected date. Your plan will begin $startDate.';
  }

  @override
  String scheduleStartDateLateWeekWarningToday(String startDate) {
    return 'Plans can’t start today. Your plan will begin $startDate.';
  }

  @override
  String get trainingDaysLabel => 'Training days per week';

  @override
  String get scheduleRunningDaysLabel => 'Choose your running days';

  @override
  String get scheduleRunningDaysHelper => 'Select the days you normally run.';

  @override
  String get scheduleRunningDaysClubHelper =>
      'Club run days are selected automatically. Edit a club run to change its days.';

  @override
  String scheduleProtectedClubDaySemantics(String day) {
    return '$day, protected club day';
  }

  @override
  String scheduleClubDaySemantics(String day) {
    return '$day, club run day';
  }

  @override
  String get scheduleRunningClubsTitle => 'Running clubs';

  @override
  String get scheduleRunningClubsSubtitle =>
      'Add recurring club runs you want to keep visible in your schedule.';

  @override
  String get scheduleAddRunningClub => 'Add a club run';

  @override
  String get scheduleEditRunningClub => 'Edit club run';

  @override
  String get scheduleClubNameLabel => 'Club name';

  @override
  String get scheduleClubNameHint => 'e.g. Tuesday & Wednesday Run Club';

  @override
  String get scheduleClubDaysLabel => 'Club run days';

  @override
  String get scheduleClubDistanceLabel => 'Typical distance per run';

  @override
  String get scheduleClubDistanceHint => 'Enter distance';

  @override
  String get scheduleClubFlexibilityLabel => 'How flexible is this?';

  @override
  String get scheduleClubProtected => 'Protected';

  @override
  String get scheduleClubFlexible => 'Flexible';

  @override
  String get scheduleClubProtectedHelper => 'Marks this run as non-negotiable.';

  @override
  String get scheduleClubEffortLabel => 'Usual effort';

  @override
  String get clubRunEffortEasySocial => 'Easy / social';

  @override
  String get clubRunEffortSteady => 'Steady';

  @override
  String get clubRunEffortWorkout => 'Workout';

  @override
  String get clubRunEffortVaries => 'Varies';

  @override
  String get scheduleClubSave => 'Save club';

  @override
  String get scheduleClubRemove => 'Remove club';

  @override
  String get scheduleClubDefaultName => 'Club run';

  @override
  String scheduleClubCardDetails(String days, String distance) {
    return '$days · $distance';
  }

  @override
  String get scheduleProtectedCommitment => 'Protected commitment';

  @override
  String get scheduleClubDayRequired => 'Choose at least one club run day.';

  @override
  String get scheduleClubDistanceInvalid => 'Enter a distance greater than 0.';

  @override
  String get longRunDayLabel => 'Preferred long run day';

  @override
  String get longRunDayHelper => 'This is the anchor of your weekly plan';

  @override
  String get dayMon => 'Mon';

  @override
  String get dayTue => 'Tue';

  @override
  String get dayWed => 'Wed';

  @override
  String get dayThu => 'Thu';

  @override
  String get dayFri => 'Fri';

  @override
  String get daySat => 'Sat';

  @override
  String get daySun => 'Sun';

  @override
  String get weekdayMonday => 'Monday';

  @override
  String get weekdayTuesday => 'Tuesday';

  @override
  String get weekdayWednesday => 'Wednesday';

  @override
  String get weekdayThursday => 'Thursday';

  @override
  String get weekdayFriday => 'Friday';

  @override
  String get weekdaySaturday => 'Saturday';

  @override
  String get weekdaySunday => 'Sunday';

  @override
  String get time20min => '20 min';

  @override
  String get time30min => '30 min';

  @override
  String get time45min => '45 min';

  @override
  String get time60min => '60 min';

  @override
  String get time75plusMin => '75+ min';

  @override
  String get time90min => '90 min';

  @override
  String get time2plusHours => '2+ hours';

  @override
  String get selectAllThatApply => 'Select all that apply';

  @override
  String get timeOfDayLabel => 'Preferred time of day';

  @override
  String get timeOfDayEarlyMorning => 'Early morning';

  @override
  String get timeOfDayMorning => 'Morning';

  @override
  String get timeOfDayAfternoon => 'Afternoon';

  @override
  String get timeOfDayEvening => 'Evening';

  @override
  String get timeOfDayNoPreference => 'No preference';

  @override
  String get preferredTimeOfDayLabel => 'Preferred time of day';

  @override
  String get healthTitle => 'Health & Injury';

  @override
  String get healthSubtitle =>
      'Help us understand any limitations so your plan keeps you safe.';

  @override
  String get currentPainLabel => 'Current pain or injury?';

  @override
  String get painNo => 'No';

  @override
  String get painMild => 'Yes, mild';

  @override
  String get painModerate => 'Yes, moderate';

  @override
  String get painSevere => 'Yes, severe';

  @override
  String get recentInjuryLabel =>
      'Running-related injury in the last 12 months?';

  @override
  String get injuryNo => 'No';

  @override
  String get injuryOnce => 'Once';

  @override
  String get injuryMultiple => 'Multiple';

  @override
  String get healthConditionsLabel => 'Health conditions affecting exercise?';

  @override
  String get planPreferenceLabel => 'Plan preference';

  @override
  String get planSafest => 'Steady';

  @override
  String get planSafestSub =>
      'Build slowly, protect against injury. One hard session a week.';

  @override
  String get planBalanced => 'Standard';

  @override
  String get planBalancedSub =>
      'Classic race training. Two hard sessions a week.';

  @override
  String get planPerformance => 'All-In';

  @override
  String get planPerformanceSub =>
      'Highest load you can absorb. Longer long runs, faster build-up.';

  @override
  String get trainingPrefsTitle => 'Training Preferences';

  @override
  String get trainingPrefsSubtitle =>
      'Choose the training load you want to absorb.';

  @override
  String get trainingPrefsPreviewTitle => 'Projected plan';

  @override
  String get trainingPrefsPreviewPeakWeek => 'Peak week';

  @override
  String get trainingPrefsPreviewLongestRun => 'Longest run';

  @override
  String get trainingPrefsPreviewSessions => 'Runs per week';

  @override
  String trainingPrefsPreviewDistanceValue(String distance, String unit) {
    return '$distance $unit';
  }

  @override
  String trainingPrefsPreviewSessionsValue(int sessions) {
    return '$sessions per week';
  }

  @override
  String get trainingPrefsDowngradeTitle => 'Safety adjustment';

  @override
  String trainingPrefsDowngradeNotice(
    String requestedTier,
    String appliedTier,
    String reason,
  ) {
    return '$requestedTier is adjusted to $appliedTier: $reason';
  }

  @override
  String get trainingPrefsDowngradeReadinessUnderprepared =>
      'your current base needs more build time';

  @override
  String get trainingPrefsDowngradeReadinessUnsupported =>
      'your race choice needs a supported distance';

  @override
  String get trainingPrefsDowngradeStravaRecovery =>
      'your recent training suggests easing back';

  @override
  String get trainingPrefsDowngradeCurrentPain => 'you reported current pain';

  @override
  String get trainingPrefsDowngradeMultipleInjuries =>
      'you reported multiple recent injuries';

  @override
  String get trainingPrefsDowngradeHealthCondition =>
      'you reported a health condition affecting exercise';

  @override
  String get trainingPrefsDowngradeGeneric =>
      'your current training signals call for a safer progression';

  @override
  String get trainingPrefsLongRunShareTitle => 'Long-run balance';

  @override
  String trainingPrefsLongRunShareNotice(int sharePercent) {
    return 'Your longest run is $sharePercent% of peak week. Adding another run would make it a safer share of your week.';
  }

  @override
  String get guidanceModeLabel => 'Preferred guidance mode';

  @override
  String get guidanceEffort => 'Effort';

  @override
  String get guidanceEffortSub => 'Train by perceived effort';

  @override
  String get guidancePace => 'Pace';

  @override
  String get guidancePaceSub => 'Train by pace targets';

  @override
  String get guidanceHeartRate => 'Heart rate';

  @override
  String get guidanceHeartRateSub => 'Train using HR zones';

  @override
  String get guidanceDecideForMe => 'Decide for me';

  @override
  String get guidanceDecideForMeSub => 'We\'ll pick the best approach';

  @override
  String get speedWorkoutsLabel => 'Speed workouts included?';

  @override
  String get onlyIfNeeded => 'Only if needed';

  @override
  String get strengthTrainingLabel => 'Strength training?';

  @override
  String get strength1DayWeek => '1 day/week';

  @override
  String get strength2DaysWeek => '2 days/week';

  @override
  String get strength3DaysWeek => '3 days/week';

  @override
  String get strengthPreferencesTitle => 'Strength Preferences';

  @override
  String get strengthPreferencesSubtitle =>
      'Tell us when lower-body strength usually happens so your running plan can protect key workouts.';

  @override
  String get strengthLiftsLabel => 'Do you do lower-body strength or leg day?';

  @override
  String get strengthFrequencyLabel => 'How many days per week?';

  @override
  String strengthFrequencyOption(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: '$days days',
      one: '1 day',
    );
    return '$_temp0';
  }

  @override
  String get strengthCategoriesLabel => 'What types of strength work?';

  @override
  String get strengthCategoriesHelper =>
      'Choose categories only. Your running plan will not prescribe exact exercises.';

  @override
  String get strengthCategoryLowerBody => 'Lower body';

  @override
  String get strengthCategoryUpperBody => 'Upper body';

  @override
  String get strengthCategoryCoreMobility => 'Core / mobility';

  @override
  String get strengthCategoryFullBody => 'Full body';

  @override
  String get strengthPreferredDaysLabel => 'Leg days';

  @override
  String get strengthPreferredDaysHelper =>
      'Pick the days you usually do lower-body strength.';

  @override
  String get strengthSameDayOrderLabel =>
      'When running and lifting share a day';

  @override
  String get strengthSameDayOrderHelper =>
      'This helps us place lower-body strength around hard runs and long runs.';

  @override
  String get strengthOrderRunFirst => 'Run first';

  @override
  String get strengthOrderRunFirstSub =>
      'Best for quality run days. Put lower-body lifting after the run or later in the day.';

  @override
  String get strengthOrderLiftFirst => 'Lift first';

  @override
  String get strengthOrderLiftFirstSub =>
      'Use when the lift matters more. Keep the run easy or separate it if legs feel heavy.';

  @override
  String get strengthOrderSeparate => 'Separate sessions';

  @override
  String get strengthOrderSeparateSub =>
      'Prefer morning/evening separation when a run and lift share a day.';

  @override
  String get strengthOrderDepends => 'It depends';

  @override
  String get strengthOrderDependsSub =>
      'We\'ll place strength around harder runs and long runs.';

  @override
  String get raceTargetTitle => 'Confirm your race target';

  @override
  String get raceTargetSuggestedSubtitle =>
      'Use this target or adjust it before your plan is created.';

  @override
  String get raceTargetCustomSubtitle =>
      'Add a target time so the plan can set the right workout paces.';

  @override
  String get raceTargetPrimaryLabel => 'Primary target';

  @override
  String get raceTargetSuggestedPrimaryLabel => 'Suggested target';

  @override
  String get raceTargetSuggestedStretchLabel => 'Stretch target';

  @override
  String get runSurfaceLabel => 'Where do you run most?';

  @override
  String get surfaceRoad => 'Road';

  @override
  String get surfaceTreadmill => 'Treadmill';

  @override
  String get surfaceTrack => 'Track';

  @override
  String get surfaceTrail => 'Trail';

  @override
  String get surfaceMixed => 'Mixed';

  @override
  String get terrainLabel => 'Terrain';

  @override
  String get terrainFlat => 'Flat';

  @override
  String get terrainSomeHills => 'Some hills';

  @override
  String get terrainHilly => 'Hilly';

  @override
  String get terrainMixed => 'Mixed';

  @override
  String get watchTitle => 'Watch & Device';

  @override
  String get watchSubtitle => 'Let us know what data sources are available.';

  @override
  String get usesWatchLabel => 'Do you use a watch or running device?';

  @override
  String get deviceLabel => 'Which device?';

  @override
  String get deviceGarmin => 'Garmin';

  @override
  String get deviceAppleWatch => 'Apple Watch';

  @override
  String get deviceCOROS => 'COROS';

  @override
  String get devicePolar => 'Polar';

  @override
  String get deviceSuunto => 'Suunto';

  @override
  String get deviceFitbit => 'Fitbit';

  @override
  String get deviceOther => 'Other';

  @override
  String get deviceDataUsageLabel => 'How should the app use your device data?';

  @override
  String get dataUsageImportAuto => 'Import runs automatically';

  @override
  String get dataUsageHROnly => 'Use heart rate only';

  @override
  String get dataUsagePaceDistance => 'Use pace and distance only';

  @override
  String get dataUsageAll => 'Use all available data';

  @override
  String get dataUsageNotSure => 'I\'m not sure';

  @override
  String get useWatchMetricsLabel => 'Use watch-based metrics?';

  @override
  String get hrOnly => 'HR only';

  @override
  String get metricsLabel => 'Which metrics?';

  @override
  String get metricHeartRate => 'Heart rate';

  @override
  String get metricHRZones => 'Heart rate zones';

  @override
  String get metricPace => 'Pace';

  @override
  String get metricDistance => 'Distance';

  @override
  String get metricCadence => 'Cadence';

  @override
  String get metricElevation => 'Elevation';

  @override
  String get metricTrainingLoad => 'Training load';

  @override
  String get metricRecoveryTime => 'Recovery time';

  @override
  String get metricNone => 'None';

  @override
  String get hrZonesLabel => 'Heart-rate-based training zones?';

  @override
  String get ifSupported => 'If supported';

  @override
  String get paceFromWatchLabel => 'Pace recommendations from watch?';

  @override
  String get autoAdjustLabel => 'Auto-adjust plan from watch data?';

  @override
  String get autoAdjustAuto => 'Auto';

  @override
  String get autoAdjustAskFirst => 'Ask first';

  @override
  String get noWatchInfo =>
      'No worries! The app works great without a watch. We\'ll guide your training differently.';

  @override
  String get noWatchGuidanceLabel => 'How should we guide your training?';

  @override
  String get noWatchEffortOnly => 'Effort only';

  @override
  String get noWatchEffortOnlySub => 'Train by how it feels';

  @override
  String get noWatchTimeBased => 'Time-based runs';

  @override
  String get noWatchTimeBasedSub => 'Run for set durations';

  @override
  String get noWatchBeginner => 'Simple beginner guidance';

  @override
  String get noWatchBeginnerSub => 'Step-by-step instructions';

  @override
  String get noWatchDecideForMe => 'Decide for me';

  @override
  String get noWatchDecideForMeSub => 'We\'ll pick what works best';

  @override
  String get recoveryTitle => 'Recovery & Lifestyle';

  @override
  String get recoverySubtitle =>
      'Quick questions to understand your recovery capacity.';

  @override
  String get sleepLabel => 'Average weekday sleep';

  @override
  String get sleepLessThan5h => '< 5h';

  @override
  String get sleep5to6h => '5–6h';

  @override
  String get sleep6to7h => '6–7h';

  @override
  String get sleep7to8h => '7–8h';

  @override
  String get sleep8plusH => '+8h';

  @override
  String get workLevelLabel => 'Work / activity level';

  @override
  String get workMostlyDesk => 'Mostly desk';

  @override
  String get workMostlyDeskSub => 'Sitting most of the day';

  @override
  String get workMixed => 'Mixed';

  @override
  String get workMixedSub => 'Some sitting, some moving';

  @override
  String get workPhysical => 'Physical job';

  @override
  String get workPhysicalSub => 'On your feet most of the day';

  @override
  String get stressLabel => 'Average stress level';

  @override
  String get stressLow => 'Low';

  @override
  String get stressModerate => 'Moderate';

  @override
  String get stressHigh => 'High';

  @override
  String get dayFeelingLabel => 'How do you feel day-to-day?';

  @override
  String get feelingFresh => 'Usually fresh';

  @override
  String get feelingSometimesTired => 'Sometimes tired';

  @override
  String get feelingOftenTired => 'Often tired';

  @override
  String get feelingAlwaysTired => 'Always tired';

  @override
  String get motivationTitle => 'Motivation & Adherence';

  @override
  String get motivationSubtitle =>
      'Help us understand what drives you and what might get in the way.';

  @override
  String get whyDoingThisLabel => 'Why are you doing this?';

  @override
  String get motivationPersonalChallenge => 'Personal challenge';

  @override
  String get motivationHealth => 'Health';

  @override
  String get motivationWeightLoss => 'Weight loss';

  @override
  String get motivationImprovePerformance => 'Improve performance';

  @override
  String get motivationRaceFriends => 'Race with friends/family';

  @override
  String get motivationDiscipline => 'Build discipline';

  @override
  String get motivationOther => 'Other';

  @override
  String get barriersLabel => 'What gets in the way of consistency?';

  @override
  String get barrierTime => 'Time';

  @override
  String get barrierMotivation => 'Motivation';

  @override
  String get barrierFatigue => 'Fatigue';

  @override
  String get barrierStress => 'Stress';

  @override
  String get barrierPain => 'Pain or soreness';

  @override
  String get barrierBoredom => 'Boredom';

  @override
  String get barrierDontKnowHow => 'I don\'t know how to train';

  @override
  String get barrierOther => 'Other';

  @override
  String get confidenceLabel => 'Confidence you\'ll stick with the plan';

  @override
  String get coachingToneLabel => 'Preferred coaching tone';

  @override
  String get toneSimple => 'Simple and direct';

  @override
  String get toneSimpleSub => 'Straight to the point';

  @override
  String get toneEncouraging => 'Encouraging';

  @override
  String get toneEncouragingSub => 'Supportive and positive';

  @override
  String get toneDetailed => 'Detailed and data-driven';

  @override
  String get toneDetailedSub => 'Numbers and explanations';

  @override
  String get toneStrict => 'Strict and performance-focused';

  @override
  String get toneStrictSub => 'Push me hard';

  @override
  String get summaryTitle => 'Your Plan Summary';

  @override
  String get summarySubtitle =>
      'Review your selections before we build your plan.';

  @override
  String get summaryGoalRace => 'Goal Race';

  @override
  String get summaryCurrentLevel => 'Current Level';

  @override
  String get onboardingFitnessSourceStravaTag => 'From Strava';

  @override
  String get summarySchedule => 'Schedule';

  @override
  String get summaryHealth => 'Health';

  @override
  String get summaryTraining => 'Training';

  @override
  String get summaryDevice => 'Device';

  @override
  String get summaryRecovery => 'Recovery';

  @override
  String get summaryMotivation => 'Motivation';

  @override
  String get summaryEverythingReady =>
      'Everything looks good. Ready to build your plan!';

  @override
  String get buildMyPlan => 'Build My Plan';

  @override
  String get editAnswers => 'Edit Answers';

  @override
  String summaryCanRun10Min(String yesNo) {
    return 'Can run 10 min: $yesNo';
  }

  @override
  String summaryFitnessDetail(String days, String volume) {
    return '$days days/wk · $volume weekly';
  }

  @override
  String summaryDaysPerWeek(String days) {
    return '$days days per week';
  }

  @override
  String summaryRunningDaysCount(String days) {
    return '$days running days';
  }

  @override
  String summaryScheduleDetail(String longRun) {
    return 'Long run $longRun';
  }

  @override
  String summaryClubRunsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count club runs',
      one: '1 club run',
    );
    return '$_temp0';
  }

  @override
  String summaryScheduleDetailWithClubs(String schedule, String clubs) {
    return '$schedule · $clubs';
  }

  @override
  String get summaryNoPain => 'No current pain';

  @override
  String summaryWithPain(String level) {
    return 'Pain: $level';
  }

  @override
  String summaryHealthDetail(String injury, String conditions) {
    return 'Injury history: $injury · Conditions: $conditions';
  }

  @override
  String summaryPlanPref(String preference) {
    return '$preference plan preference';
  }

  @override
  String summaryGuidanceBased(String mode) {
    return '$mode-based guidance';
  }

  @override
  String summaryDeviceConnected(String device) {
    return '$device connected';
  }

  @override
  String get summaryNoWatch => 'No watch';

  @override
  String summaryDeviceDetail(String usage, String hrZones, String auto) {
    return '$usage · HR zones: $hrZones · Auto-adjust: $auto';
  }

  @override
  String summarySleepHours(String hours) {
    return '$hours sleep';
  }

  @override
  String summaryRecoveryDetail(String work, String stress, String feeling) {
    return '$work · $stress stress · $feeling';
  }

  @override
  String summaryMotivationDetail(String tone, String score) {
    return '$tone tone · Confidence $score/10';
  }

  @override
  String get planGenerationTitle => 'Building Your Plan';

  @override
  String get planGenerationMsg1 => 'Analyzing your fitness profile...';

  @override
  String get planGenerationMsg2 => 'Mapping out your training schedule...';

  @override
  String get planGenerationMsg3 => 'Building your weekly structure...';

  @override
  String get planGenerationMsg4 => 'Personalizing session targets...';

  @override
  String get planGenerationMsg5 => 'Crafting your race-day strategy...';

  @override
  String get planGenerationMsg6 =>
      'Training plans take up to a minute to personalize…';

  @override
  String get planGenerationMsg7 =>
      'Adjusting your plan to your goal race and fitness level…';

  @override
  String get planGenerationMsg8 => 'Almost there — great things take a moment…';

  @override
  String get planGenerationMsg9 =>
      'Putting the finishing touches on your plan…';

  @override
  String get planGenerationErrorTitle => 'Couldn\'t generate your plan';

  @override
  String get planGenerationErrorSubtitle =>
      'Something went wrong. Your answers are saved.';

  @override
  String get planGenerationRetry => 'Try Again';

  @override
  String get planGenerationUseStarter => 'Use Starter Plan for now';

  @override
  String get planReadyStarterBanner =>
      'This is a general starter plan, not personalized to your profile.';

  @override
  String get planReadyPersonalizeAction => 'Generate my personalized plan';

  @override
  String get monthJanuary => 'January';

  @override
  String get monthFebruary => 'February';

  @override
  String get monthMarch => 'March';

  @override
  String get monthApril => 'April';

  @override
  String get monthMay => 'May';

  @override
  String get monthJune => 'June';

  @override
  String get monthJuly => 'July';

  @override
  String get monthAugust => 'August';

  @override
  String get monthSeptember => 'September';

  @override
  String get monthOctober => 'October';

  @override
  String get monthNovember => 'November';

  @override
  String get monthDecember => 'December';

  @override
  String get errorGeneric => 'Something went wrong. Please try again.';

  @override
  String planReadyWeekPlanName(String weeks, String race) {
    return '$weeks-Week $race';
  }

  @override
  String get planReadyTitle => 'Your plan is ready';

  @override
  String get planReadyGoalLabel => 'Goal';

  @override
  String get planReadyScheduleLabel => 'Schedule';

  @override
  String get planReadyLongRunsLabel => 'Long Runs';

  @override
  String get planReadyGuidanceModeLabel => 'Guidance Mode';

  @override
  String planReadyGoalDescription(String race) {
    return 'Complete a $race';
  }

  @override
  String planReadyScheduleValue(String weeks, String runsPerWeek) {
    return '$weeks weeks • $runsPerWeek runs/week';
  }

  @override
  String get planReadyDescription =>
      'Tailored exactly to your fitness and schedule. We\'ll safely build your endurance so you reach the finish line feeling strong.';

  @override
  String get planReadyStartPlan => 'Start Plan';

  @override
  String get planReadyViewFullWeek => 'View Full Week';

  @override
  String get planMetadataTitle => 'Professional rationale';

  @override
  String get planMetadataReadinessLabel => 'Readiness';

  @override
  String get planMetadataConfidenceLabel => 'Confidence';

  @override
  String get planMetadataCurrentVolumeLabel => 'Current volume';

  @override
  String get planMetadataTargetsLabel => 'Targets';

  @override
  String get planMetadataPhaseStrategyLabel => 'Phase strategy';

  @override
  String get planMetadataRationaleLabel => 'Rationale';

  @override
  String get planMetadataTrainingIntentLabel => 'Training intent';

  @override
  String planMetadataTrainingIntentDowngrade(
    String requestedTier,
    String appliedTier,
    String reason,
  ) {
    return '$requestedTier adjusted to $appliedTier: $reason';
  }

  @override
  String get planMetadataDowngradeReadinessUnderprepared =>
      'your current base needs more build time';

  @override
  String get planMetadataDowngradeReadinessUnsupported =>
      'your race choice needs a supported distance';

  @override
  String get planMetadataDowngradeStravaRecovery =>
      'your recent training suggests easing back';

  @override
  String get planMetadataDowngradeCurrentPain => 'you reported current pain';

  @override
  String get planMetadataDowngradeMultipleInjuries =>
      'you reported multiple recent injuries';

  @override
  String get planMetadataDowngradeHealthCondition =>
      'you reported a health condition affecting exercise';

  @override
  String get planMetadataDowngradeGeneric =>
      'your current training signals call for a safer progression';

  @override
  String get planMetadataLongRunAdvisoryLabel => 'Long-run balance';

  @override
  String planMetadataLongRunAdvisory(int sharePercent) {
    return 'The longest run is $sharePercent% of peak week. Adding another run would make it a safer share of your week.';
  }

  @override
  String get planMetadataReadinessRaceReady => 'Race ready';

  @override
  String get planMetadataReadinessPrepared => 'Prepared';

  @override
  String get planMetadataReadinessDeveloping => 'Developing';

  @override
  String get planMetadataReadinessUnderprepared => 'Underprepared';

  @override
  String get planMetadataReadinessUnsupported => 'Unsupported';

  @override
  String get planMetadataConfidenceHigh => 'High confidence';

  @override
  String get planMetadataConfidenceMedium => 'Medium confidence';

  @override
  String get planMetadataConfidenceLimited => 'Limited confidence';

  @override
  String get planMetadataSourceStrava => 'Strava source';

  @override
  String get planMetadataSourceManual => 'Manual source';

  @override
  String get planMetadataSourceMixed => 'Mixed source';

  @override
  String get planMetadataSourceUnknown => 'Unknown source';

  @override
  String planMetadataVolumeValue(String value) {
    return '$value km/week';
  }

  @override
  String planMetadataRunsValue(String value) {
    return '$value runs/week';
  }

  @override
  String planMetadataEvidenceTargetValue(String target) {
    return 'Evidence $target';
  }

  @override
  String planMetadataAmbitiousTargetValue(String target) {
    return 'Ambitious $target';
  }

  @override
  String get planMetadataUnsupportedTarget => 'not supported';

  @override
  String planMetadataPaceValue(String pace) {
    return '$pace/km';
  }

  @override
  String planMetadataPhaseWeeks(String phase, int weeks) {
    return '$phase ${weeks}w';
  }

  @override
  String get planMetadataPhaseBase => 'Base';

  @override
  String get planMetadataPhaseBuild => 'Build';

  @override
  String get planMetadataPhaseSpecific => 'Specific';

  @override
  String get planMetadataPhasePeak => 'Peak';

  @override
  String get planMetadataPhaseTaperRace => 'Taper';

  @override
  String get planMetadataPhaseSafeBuild => 'Safe build';

  @override
  String get planMetadataPhaseUnsupportedFallback => 'Fallback';

  @override
  String get planMetadataTaperFocusLabel => 'Taper focus';

  @override
  String get planMetadataTaperFocusShortPlan =>
      'Freshen up; no fitness-building workouts remain.';

  @override
  String get planMetadataTaperFocusFiveK =>
      'Keep strides sharp and reduce total volume.';

  @override
  String get planMetadataTaperFocusTenK =>
      'Keep one light 10K-rhythm touch and arrive fresh.';

  @override
  String get planMetadataTaperFocusHalfMarathon =>
      'Reduce long-run load and preserve threshold feel.';

  @override
  String get planMetadataTaperFocusMarathon =>
      'Protect freshness, fueling, sleep, and easy movement.';

  @override
  String get planMetadataTaperFocusUnsupported =>
      'Reduce volume and keep all running comfortable.';

  @override
  String get planGuidancePaceZonesTitle => 'Pace Zones';

  @override
  String get planGuidanceRaceGuidanceTitle => 'Race Day Guidance';

  @override
  String get raceDayInfoTitle => 'Race Day';

  @override
  String get raceDayInfoSubtitle => 'Race strategy and final reminders';

  @override
  String get raceDayInfoBadge => 'Info';

  @override
  String get raceDayInfoDetailSubtitle =>
      'Review the plan for how to approach the race. This is guidance only, not a run to start in the app.';

  @override
  String get raceDayInfoFallback =>
      'Start controlled, settle into rhythm, and finish with your strongest sustainable effort.';

  @override
  String get raceGuidanceExecutionLabel => 'Race day execution';

  @override
  String get raceGuidanceWarmupLabel => 'Warmup';

  @override
  String get raceGuidanceSplitPlanLabel => 'Split plan';

  @override
  String get raceGuidanceWhenToPressLabel => 'When to push';

  @override
  String get raceGuidanceWhatToAvoidLabel => 'What to avoid';

  @override
  String get raceGuidanceCoachingNotesLabel => 'Coaching notes';

  @override
  String get planGuidanceRaceDayExecutionLabel => 'Race Day Execution';

  @override
  String get planGuidanceWarmupLabel => 'Warmup';

  @override
  String get planGuidancePrimaryTargetLabel => 'Primary target';

  @override
  String get planGuidanceStretchTargetLabel => 'Stretch target';

  @override
  String get planGuidanceSplitPlanLabel => 'Split plan';

  @override
  String get planGuidanceWhenToPressLabel => 'When to push';

  @override
  String get planGuidanceWhatToAvoidLabel => 'What to avoid';

  @override
  String get planGuidanceCoachingNotesLabel => 'Coaching notes';

  @override
  String get planGuidanceSleepNotesLabel => 'Sleep';

  @override
  String get planGuidanceFuelingNotesLabel => 'Fueling';

  @override
  String get planGuidanceHydrationNotesLabel => 'Hydration';

  @override
  String get planGuidanceTaperRemindersLabel => 'Taper reminders';

  @override
  String get planGuidanceWeatherCourseNotesLabel => 'Weather and course';

  @override
  String planGuidanceAtMostPace(String zoneValue, String unit) {
    return 'No faster than $zoneValue $unit';
  }

  @override
  String planGuidanceAtLeastPace(String zoneValue, String unit) {
    return 'No slower than $zoneValue $unit';
  }

  @override
  String get planSupportStrengthLabel => 'Strength';

  @override
  String get planSupportMobilityLabel => 'Mobility';

  @override
  String get planSupportDrillsLabel => 'Drills';

  @override
  String get planSupportSessionLoadLabel => 'Load';

  @override
  String get planSupportSessionTimingLabel => 'Timing';

  @override
  String get planSupportSessionInterferenceLabel => 'Interference';

  @override
  String get planSupportSessionTaperLabel => 'Taper';

  @override
  String get supportSessionLoadLight => 'Light';

  @override
  String get supportSessionLoadModerate => 'Moderate';

  @override
  String get supportSessionLoadHigh => 'High';

  @override
  String get supportSessionTimingOnOffDays => 'On off days';

  @override
  String get supportSessionTimingNextDay => 'Next day';

  @override
  String get supportSessionTimingSameDay => 'Same day';

  @override
  String get supportSessionInterferenceAvoidDayBeforeLongRun =>
      'Avoid day before long run';

  @override
  String get supportSessionInterferenceAvoidDayBeforeRace =>
      'Avoid day before race';

  @override
  String get supportSessionInterferenceAvoidDayBeforeKeyWorkout =>
      'Avoid day before key workout';

  @override
  String get supportSessionTaperReduceLoadWeekBeforeRace =>
      'Reduce load week before race';

  @override
  String get supportSessionTaperReduceLoad => 'Reduce load';

  @override
  String fullPlanRunsValue(int value) {
    return '$value runs';
  }

  @override
  String get homeTitle => 'Today';

  @override
  String get homeSectionTodaysWorkout => 'Today\'s Workout';

  @override
  String get homeSectionUpNext => 'Up Next';

  @override
  String get homeSectionThisWeek => 'This Week';

  @override
  String get homeLogPastRun => 'Log Past Run';

  @override
  String get homeFullWeek => 'Full Week';

  @override
  String get workoutDurationLabel => 'Duration';

  @override
  String get workoutDistanceLabel => 'Distance';

  @override
  String get workoutTargetGuidanceLabel => 'Target Guidance';

  @override
  String get sessionDescEasyRun =>
      'Build your aerobic base for the Half Marathon. Keep the pace conversational throughout.';

  @override
  String sessionDescIntervals(
    int reps,
    String repDistance,
    int recoverySeconds,
  ) {
    return '$reps×$repDistance @ 5K pace. ${recoverySeconds}s recovery jog between each rep.';
  }

  @override
  String get sessionDescLongRun =>
      'Your key long run this week. Builds the endurance needed for your Half Marathon race day.';

  @override
  String get sessionDescRecoveryRun =>
      'Active recovery run to flush fatigue. Keep the effort very easy — slower than you think.';

  @override
  String get sessionDescTempoRun =>
      'Comfortably hard effort. You should be able to speak a few words but not hold a conversation.';

  @override
  String get workoutViewDetailsButton => 'View Workout';

  @override
  String get weekProgressRunsLabel => 'Runs';

  @override
  String get weekProgressVolumeLabel => 'Volume';

  @override
  String weekProgressFooter(String totalVolume, String unit) {
    return 'On track to hit $totalVolume $unit planned';
  }

  @override
  String get homeVolumeUnit => 'km';

  @override
  String get tabToday => 'Today';

  @override
  String get tabPlan => 'Plan';

  @override
  String get tabProgress => 'Progress';

  @override
  String get tabSettings => 'Settings';

  @override
  String weeklyPlanTitle(String week, String total) {
    return 'Week $week of $total';
  }

  @override
  String get weeklyPlanDistanceLabel => 'Distance';

  @override
  String get weeklyPlanTimeLabel => 'Time';

  @override
  String get weeklyPlanRunsLabel => 'Runs';

  @override
  String get weeklyPlanScheduleLabel => 'Schedule';

  @override
  String get weeklyPlanRestTitle => 'Rest';

  @override
  String get weeklyPlanRestSubtitle => 'Recovery day';

  @override
  String get weeklyPlanNowBadge => 'Now';

  @override
  String get weeklyPlanViewFullPlan => 'View Full Plan';

  @override
  String get weeklyPlanSessionEasyRun => 'Easy Run';

  @override
  String get weeklyPlanSessionIntervals => 'Intervals';

  @override
  String get weeklyPlanSessionLongRun => 'Long Run';

  @override
  String get weeklyPlanSessionRecoveryRun => 'Recovery Run';

  @override
  String get sessionTypeProgressionRun => 'Progression Run';

  @override
  String get sessionTypeHillRepeats => 'Hill Repeats';

  @override
  String get sessionTypeFartlek => 'Fartlek';

  @override
  String get sessionTypeThresholdRun => 'Threshold Run';

  @override
  String get sessionTypeRacePaceRun => 'Race Pace Run';

  @override
  String get sessionTypeCrossTraining => 'Cross Training';

  @override
  String get sessionTypeRestDay => 'Rest Day';

  @override
  String get sessionCategoryEndurance => 'Endurance';

  @override
  String get sessionCategorySpeedWork => 'Speed Work';

  @override
  String get sessionCategoryThreshold => 'Threshold';

  @override
  String get sessionCategoryRaceSpecific => 'Race Specific';

  @override
  String get sessionCategoryRecovery => 'Recovery';

  @override
  String get sessionCategoryRest => 'Rest';

  @override
  String get weeklyPlanDayMon => 'Mon';

  @override
  String get weeklyPlanDayTue => 'Tue';

  @override
  String get weeklyPlanDayWed => 'Wed';

  @override
  String get weeklyPlanDayThu => 'Thu';

  @override
  String get weeklyPlanDayFri => 'Fri';

  @override
  String get weeklyPlanDaySat => 'Sat';

  @override
  String get weeklyPlanDaySun => 'Sun';

  @override
  String get weeklyPlanDayToday => 'Today';

  @override
  String get progressTitle => 'Progress';

  @override
  String get progressSubtitle => 'You\'re building a solid habit. Keep it up.';

  @override
  String get progressStreakBannerSubtitle =>
      'You\'re staying consistently active.';

  @override
  String get progressWeeklyVolumeTitle => 'Weekly Volume';

  @override
  String get progressTrendingUp => 'Trending Up';

  @override
  String get progressRunsThisWeek => 'runs this week';

  @override
  String get progressDistanceLabel => 'Distance';

  @override
  String get progressTimeLabel => 'Time';

  @override
  String get progressStreakLabel => 'Streak';

  @override
  String get progressRunsLabel => 'Runs';

  @override
  String get progressRunsCompleted => 'Completed';

  @override
  String progressStreakSubtitle(String count) {
    return '$count weeks in a row';
  }

  @override
  String progressTrendUp(String percent) {
    return '▲ $percent% vs last mo';
  }

  @override
  String progressTrendDown(String percent) {
    return '▼ $percent% vs last mo';
  }

  @override
  String get progressWeeksUnit => 'wks';

  @override
  String get progressHourUnit => 'h';

  @override
  String get progressMinuteUnit => 'm';

  @override
  String get progressLongestRunTitle => 'Longest Run';

  @override
  String progressLongestRunImproved(String distance) {
    return '+$distance since start';
  }

  @override
  String get progressRecentSessionsTitle => 'Recent Sessions';

  @override
  String get progressViewAll => 'View All ›';

  @override
  String get completedSessionsTitle => 'Completed Sessions';

  @override
  String completedSessionsSummary(String count) {
    return '$count sessions completed';
  }

  @override
  String get completedSessionsEmpty => 'No completed sessions yet';

  @override
  String get progressSessionTempoRun => 'Tempo Run';

  @override
  String get sessionTypeTempoRun => 'Tempo Run';

  @override
  String get progressYesterday => 'Yesterday';

  @override
  String get progressTuesdayLabel => 'Tuesday';

  @override
  String get progressLastSunday => 'Last Sunday';

  @override
  String get progressWeekPrefix => 'W';

  @override
  String get profileDefaultName => 'User Name';

  @override
  String profileWeekShort(String week) {
    return 'Week $week';
  }

  @override
  String profileWeekFull(String week, String total) {
    return 'Week $week of $total';
  }

  @override
  String get trainingPlanEffortEasy => 'Easy';

  @override
  String get trainingPlanEffortModerate => 'Moderate';

  @override
  String get trainingPlanEffortHard => 'Hard';

  @override
  String get trainingPlanEffortVeryEasy => 'Very Easy';

  @override
  String get sessionChangeReasonLabel => 'Why this session changed';

  @override
  String get changeReasonRaceWeek => 'Reduced for race week.';

  @override
  String get changeReasonTaper => 'Reduced for taper and race readiness.';

  @override
  String get changeReasonDeload => 'Reduced for a recovery week.';

  @override
  String changeReasonUnselectedWeekday(String day) {
    return 'Rest day: $day is not one of your selected running days.';
  }

  @override
  String get changeReasonHealthGuardrail =>
      'Reduced to respect your health guardrails.';

  @override
  String get changeReasonRecoveryGuardrail =>
      'Reduced to protect your recovery.';

  @override
  String get changeReasonInfeasibleWeek =>
      'Adjusted to keep this week manageable.';

  @override
  String get changeReasonBeforeLongRun => 'Rest before your long run.';

  @override
  String get changeReasonScheduledRest =>
      'Scheduled rest supports your training balance.';

  @override
  String get changeReasonQualityBudget =>
      'Easy or rest work keeps quality training within this week\'s limit.';

  @override
  String sessionCompletedAt(String time) {
    return 'Completed · $time';
  }

  @override
  String weeklyCalendarSessionsDone(String completed, String total) {
    return '$completed of $total sessions done';
  }

  @override
  String get progressCurrentWeek => 'CURRENT WEEK';

  @override
  String get progressElevationLabel => 'Elevation';

  @override
  String get progressSeeFullData => 'See Full Data';

  @override
  String get settingsTitle => 'Settings';

  @override
  String get settingsGeneralSection => 'General';

  @override
  String get settingsAccount => 'Account';

  @override
  String get settingsIntegrations => 'Integrations';

  @override
  String get settingsAvailableIntegrationsSection => 'Available Integrations';

  @override
  String get settingsAppleHealth => 'Apple Health';

  @override
  String get settingsHealthExportPermissionDenied =>
      'Apple Health access was denied. You can enable it in Settings.';

  @override
  String get settingsHealthExportOpenSettings => 'Open Settings';

  @override
  String get settingsHealthConnect => 'Health Connect';

  @override
  String get settingsStrava => 'Strava';

  @override
  String get settingsStravaConnectSuccess => 'Strava connected.';

  @override
  String get settingsStravaConnectError =>
      'We couldn\'t connect Strava right now.';

  @override
  String get settingsStravaDisconnectSuccess => 'Strava disconnected.';

  @override
  String get settingsStravaDisconnectError =>
      'We couldn\'t disconnect Strava right now.';

  @override
  String get settingsAccountProfileSection => 'Profile';

  @override
  String get settingsAccountSecuritySection => 'Security';

  @override
  String get settingsAccountNameLabel => 'Name';

  @override
  String get settingsAccountSexLabel => 'Sex';

  @override
  String get settingsAccountNotSet => 'Not set';

  @override
  String get settingsAccountSecurityUnavailableTitle => 'Coming soon';

  @override
  String get settingsAccountEmailUnavailableSubtitle =>
      'Email changes will be available when account authentication is connected.';

  @override
  String get settingsAccountPasswordUnavailableSubtitle =>
      'Password changes will be available when account authentication is connected.';

  @override
  String get settingsPlanGoalsSection => 'Plan & Goals';

  @override
  String get settingsUpdatePlanInfo => 'Update Plan Info';

  @override
  String get settingsEditGoal => 'Edit Goal';

  @override
  String get settingsNewGoal => 'New Goal';

  @override
  String get settingsChangeSchedule => 'Change Schedule';

  @override
  String get settingsSummaryGoalSection => 'Goal';

  @override
  String get settingsSummaryTrainingSection => 'Training Preferences';

  @override
  String get settingsEditGoalIntroTitle =>
      'Update the goal you are already training for';

  @override
  String get settingsEditGoalIntroSubtitle =>
      'You can review your race and date before saving the changes.';

  @override
  String get settingsEditGoalIntroPointRace => 'Adjust your race distance.';

  @override
  String get settingsEditGoalIntroPointDate =>
      'Update the race date if your timeline has changed.';

  @override
  String get settingsEditGoalIntroPointPriority =>
      'Review the race details before saving.';

  @override
  String get settingsEditGoalIntroPointTraining =>
      'Review your training preferences before finishing the update.';

  @override
  String get settingsNewGoalIntroTitle =>
      'Set a brand-new goal for your training';

  @override
  String get settingsNewGoalIntroSubtitle =>
      'This flow starts fresh so you can choose a different race and save a new goal for your plan.';

  @override
  String get settingsNewGoalIntroPointRace => 'Choose a new race distance.';

  @override
  String get settingsNewGoalIntroPointDate =>
      'Set a new date and timeline for the goal.';

  @override
  String get settingsNewGoalIntroPointPlan =>
      'Save a fresh goal without changing your schedule here.';

  @override
  String get settingsNewGoalIntroPointTraining =>
      'Set the training preferences you want to use with this goal.';

  @override
  String get newGoalManualResultTitle => 'Enter a recent result';

  @override
  String get newGoalManualResultSubtitle =>
      'Use a recent hard effort. This sets an estimate range; it does not change your workout paces directly.';

  @override
  String get newGoalResultDistance => 'Distance';

  @override
  String get newGoalResultDistanceHint => 'Kilometers, for example 5';

  @override
  String get newGoalResultTime => 'Time';

  @override
  String get newGoalResultTimeHint => 'HH:MM:SS';

  @override
  String get newGoalResultDate => 'When did you run it?';

  @override
  String get newGoalHardEffortQuestion => 'Was this a hard, sustained effort?';

  @override
  String get newGoalManualResultValidation =>
      'Enter a positive distance, a time in HH:MM:SS, and the date of a hard effort.';

  @override
  String get newGoalManualResultSubmissionError =>
      'That result could not be used yet. Please try again.';

  @override
  String get newGoalManualResultUseButton => 'Use this result';

  @override
  String get newGoalFitnessCheckTitle => 'Let’s ground this in your running';

  @override
  String get newGoalFitnessCheckSubtitle =>
      'We need one recent hard effort before we estimate this goal. You can use a recent run, enter a result, or schedule a benchmark.';

  @override
  String get newGoalEnterRecentResult => 'Enter a recent result';

  @override
  String get newGoalReviewChangesTitle => 'Review changes';

  @override
  String newGoalReviewChangesSubtitle(String flowLabel) {
    return 'Review your $flowLabel details and training preferences before saving them.';
  }

  @override
  String get newGoalReviewYourSetup => 'Review your setup';

  @override
  String get newGoalBuildPlanPreview => 'Build proposed plan preview';

  @override
  String get newGoalSummaryGoalSection => 'Goal';

  @override
  String get newGoalSummaryTrainingSection => 'Training preferences';

  @override
  String get newGoalAcceptChanges => 'Save changes';

  @override
  String get newGoalViewPlan => 'View Plan';

  @override
  String get newGoalErrorAuth => 'Sign in again to continue with this goal.';

  @override
  String get newGoalErrorInvalid => 'Check the goal details and try again.';

  @override
  String get newGoalErrorTimeout => 'The preview took too long. Try again.';

  @override
  String get newGoalErrorStale =>
      'Your active plan changed. Generate a fresh preview.';

  @override
  String get newGoalErrorExpired =>
      'This preview expired. Generate a fresh one.';

  @override
  String get newGoalErrorConflict => 'This preview can no longer be applied.';

  @override
  String get newGoalErrorParse => 'We could not read the proposed plan.';

  @override
  String get newGoalErrorGeneric => 'Something went wrong. Try again.';

  @override
  String get newGoalNoDate => 'No fixed date';

  @override
  String get newGoalDiscard => 'Discard draft changes';

  @override
  String get newGoalPreviewLoading => 'Building your proposed plan preview…';

  @override
  String get newGoalNoFixedDate => 'No fixed date';

  @override
  String get newGoalReplaceCurrentPlan => 'Replace current plan?';

  @override
  String get newGoalReplaceCurrentPlanSubtitle =>
      'This will apply the candidate plan and replace your currently active plan.';

  @override
  String get newGoalFullPlanTitle => 'Full proposed plan';

  @override
  String newGoalFullPlanNote(int count) {
    return 'This is the full $count-week candidate plan generated from your settings and goal update. Complete sessions already marked as done remain preserved.';
  }

  @override
  String get newGoalComparisonSection => 'Goal comparison';

  @override
  String get newGoalCurrentGoalLabel => 'Your current goal';

  @override
  String get newGoalProposedLabel => 'Proposed goal';

  @override
  String get newGoalProposalTitle => 'New plan preview';

  @override
  String get newGoalProposalTimelineTitle => 'Plan timeline';

  @override
  String get newGoalProposalTimelineStart => 'Start date';

  @override
  String get newGoalProposalTimelineEnd => 'End date';

  @override
  String get newGoalProposalTimelineWeeks => 'Weeks';

  @override
  String get newGoalProposalTimelineMode => 'Timeline mode';

  @override
  String get newGoalProposalRhythmTitle => 'Weekly rhythm';

  @override
  String get newGoalProposalRhythmSummary => 'First proposed week';

  @override
  String get newGoalProposalRhythmNoSessions =>
      'No scheduled training sessions in the first week';

  @override
  String get newGoalProposalPhaseStrategyTitle => 'Phase strategy';

  @override
  String get newGoalProposalNoPhaseStrategy =>
      'Phase strategy is unavailable for this plan';

  @override
  String get newGoalProposalModeShortFixedDate => 'Short fixed date';

  @override
  String get newGoalProposalModeNoFixedDate => 'No fixed date';

  @override
  String get newGoalProposalEstimateTitle => 'Estimated finish window';

  @override
  String newGoalProposalPlanSummary(int weekCount, int sessionCount) {
    return '$weekCount week plan with $sessionCount sessions';
  }

  @override
  String get newGoalProposalConsequences => 'Impact on your current plan';

  @override
  String get newGoalProposalConsequencesBody =>
      'Your completed progress is preserved. Remaining workouts in your current plan are replaced only after you approve this new plan.';

  @override
  String get newGoalProposalModeLongTerm => 'Long-term';

  @override
  String get newGoalProposalModeShortTerm => 'Short-term';

  @override
  String get newGoalProposalModeMediumTerm => 'Medium-term';

  @override
  String get newGoalProposalModeStandard => 'Standard';

  @override
  String get newGoalProposalModeAbbreviated => 'Abbreviated';

  @override
  String get newGoalProposalModeRaceSupport => 'Race support';

  @override
  String get newGoalKeepCurrentPlan => 'Keep current plan';

  @override
  String get newGoalReplaceCurrentPlanBody =>
      'Your completed progress is kept and will not be restored if changed. After you approve, remaining current-plan workouts are replaced with your candidate plan, and this action cannot be undone.';

  @override
  String newGoalEndsOn(String date) {
    return 'Ends $date';
  }

  @override
  String newGoalTotalWeeks(int count) {
    return '$count total weeks';
  }

  @override
  String newGoalEstimatedFinishRange(String faster, String slower) {
    return '$faster to $slower';
  }

  @override
  String newGoalEstimateConfidence(String confidence) {
    return 'Confidence $confidence based on your recent data';
  }

  @override
  String get newGoalImpactSection => 'Plan impact';

  @override
  String get newGoalNextTwoWeeks => 'Your next two weeks';

  @override
  String get newGoalRecommendedResult => 'Suggested recent results';

  @override
  String get newGoalSafeDatesLabel => 'Recommended dates';

  @override
  String get newGoalNoSafeDates =>
      'There are no safe benchmark dates in this plan right now. Enter a recent result instead.';

  @override
  String get newGoalNoDateNote =>
      'We will use a standard build without a race-specific taper.';

  @override
  String get newGoalScheduleAssessmentButton => 'Schedule fitness check';

  @override
  String get newGoalRetry => 'Try again';

  @override
  String get newGoalInProgressTitle => 'Fitness check scheduled';

  @override
  String get newGoalInProgressSubtitle =>
      'Your current plan stays unchanged. Add the result when you have completed it to continue creating your plan.';

  @override
  String get newGoalCancelAssessment => 'Cancel fitness check';

  @override
  String get newGoalPreviewExpired =>
      'This preview has expired and cannot be applied.';

  @override
  String get newGoalFreshPreview => 'Generate a fresh preview';

  @override
  String get newGoalFullPlanUnavailable =>
      'No proposal plan is available for this goal yet. Return and generate one first.';

  @override
  String get newGoalSuccessTitle => 'Your plan is ready';

  @override
  String get newGoalSuccessSubtitle =>
      'Your completed sessions are preserved. The new plan starts at your next unfinished session.';

  @override
  String newGoalSuccessPreservedProgress(int count) {
    return '$count completed sessions preserved';
  }

  @override
  String newGoalSuccessNextSession(String date, String sessionType) {
    return 'Next session: $date · $sessionType';
  }

  @override
  String get newGoalViewFullPlan => 'View full plan';

  @override
  String get newGoalViewFullProposedPlan => 'View full proposed plan';

  @override
  String newGoalEstimateSource(String source) {
    return 'Source: $source';
  }

  @override
  String get newGoalEstimateSourceRaceEstimator =>
      'Estimated from your recent race-target model.';

  @override
  String get newGoalEstimateSourceManual =>
      'Estimated from your manual result.';

  @override
  String get newGoalEstimateSourceStrava => 'Estimated from your Strava data.';

  @override
  String get newGoalEstimateSourceServer =>
      'Estimated from the server recommendation.';

  @override
  String get newGoalEstimateSourceUnknown => 'estimated from your profile';

  @override
  String newGoalWeekLabel(int week) {
    return 'Week $week';
  }

  @override
  String newGoalPreservedCount(int count) {
    return '$count sessions preserved';
  }

  @override
  String newGoalSuggestedActivity(String date, String distance, String time) {
    return '$date · $distance km in $time';
  }

  @override
  String get newGoalUseThisActivity => 'Use this result';

  @override
  String get newGoalConfidenceHigh => 'High';

  @override
  String get newGoalConfidenceMedium => 'Medium';

  @override
  String get newGoalConfidenceLimited => 'Limited';

  @override
  String get newGoalWarningShortNoticeTitle => 'Short preparation window';

  @override
  String get newGoalWarningShortNoticeBody =>
      'Your race is within 4 weeks. The plan will prioritize a safer build and taper.';

  @override
  String get newGoalWarningRaceWeekTitle => 'Race week plan';

  @override
  String get newGoalWarningRaceWeekBody =>
      'With less than one week, this update emphasizes recovery, a short activation, and race-day guidance.';

  @override
  String get newGoalWarningReadinessGapTitle => 'Readiness gap';

  @override
  String get newGoalWarningReadinessGapBody =>
      'The plan keeps a conservative progression while your recent training catches up to this goal.';

  @override
  String get newGoalWarningLimitedEvidenceTitle => 'Limited evidence';

  @override
  String get newGoalWarningLimitedEvidenceBody =>
      'The estimated range is intentionally broader until more hard-effort data is available.';

  @override
  String get newGoalWarningNoFixedDateTitle => 'Flexible timeline';

  @override
  String get newGoalWarningNoFixedDateBody =>
      'This plan uses a standard build and does not include a race-specific taper.';

  @override
  String get newGoalWarningUnknownTitle => 'Timing note';

  @override
  String get newGoalWarningUnknownBody =>
      'This plan includes a timing recommendation that could not be localized. Review the details before you apply.';

  @override
  String get settingsPreferencesSection => 'Preferences';

  @override
  String get settingsLanguage => 'Language';

  @override
  String get settingsLanguageEnglish => 'English';

  @override
  String get settingsLanguageSpanish => 'Spanish';

  @override
  String get settingsLanguageValue => 'English';

  @override
  String get settingsUnits => 'Units';

  @override
  String get settingsUnitsMetric => 'Metric (km)';

  @override
  String get settingsUnitsImperial => 'Imperial (mi)';

  @override
  String get settingsUnitsDistanceSection => 'Distance';

  @override
  String get settingsUnitsElevationSection => 'Elevation';

  @override
  String get settingsUnitsMeters => 'Meters (m)';

  @override
  String get settingsUnitsFeet => 'Feet (ft)';

  @override
  String get settingsUnitsValue => 'Metric (km)';

  @override
  String get settingsNotifications => 'Notifications';

  @override
  String get settingsNotificationsValue => 'Enabled';

  @override
  String get settingsConnectedDevicesSection => 'Connected Devices';

  @override
  String get settingsGarminConnect => 'Garmin Connect';

  @override
  String get settingsConnected => 'Connected';

  @override
  String get settingsNoConnectedDevices => 'No connected devices yet';

  @override
  String get settingsLogOut => 'Log Out';

  @override
  String get settingsAccountDelete => 'Delete Account';

  @override
  String get settingsAccountDeleteConfirmTitle => 'Delete Account?';

  @override
  String get settingsAccountDeleteConfirmBody =>
      'This will permanently delete your account and all data. This action cannot be undone.';

  @override
  String get settingsAccountDeleteConfirmCta => 'Delete';

  @override
  String get settingsAccountDeleteCancel => 'Cancel';

  @override
  String get settingsAccountDeleteError =>
      'Failed to delete account. Please try again.';

  @override
  String get settingsAccountDeleteSuccess => 'Account deleted successfully.';

  @override
  String settingsVersion(String appName, String version, String buildNumber) {
    return '$appName v$version (Build $buildNumber)';
  }

  @override
  String get sessionDetailTitle => 'Workout';

  @override
  String get sessionDetailSessionType => 'Speed Work';

  @override
  String get sessionDetailTotalDistanceLabel => 'Total Distance';

  @override
  String get sessionDetailEstDurationLabel => 'Est. Duration';

  @override
  String get sessionDetailWorkoutStructure => 'Workout Structure';

  @override
  String get sessionDetailWarmUp => 'Warm-up';

  @override
  String get sessionDetailWarmUpNote => 'Easy pace, Zone 2';

  @override
  String get sessionDetailIntervals => 'Intervals';

  @override
  String get sessionDetailIntervalsNote => 'Hard effort, Zone 4';

  @override
  String get sessionDetailStrides => 'Strides';

  @override
  String get sessionDetailCoolDown => 'Cool-down';

  @override
  String get sessionDetailCoolDownDuration => '10 min';

  @override
  String get sessionDetailCoolDownNote => 'Easy pace or walk';

  @override
  String get sessionDetailStartWorkout => 'Start Workout';

  @override
  String get sessionDetailSupportTitle => 'Support Session';

  @override
  String get sessionDetailSupportTypeLabel => 'Type';

  @override
  String get sessionDetailSupportStatusLabel => 'Status';

  @override
  String get sessionDetailSupportMetadataLabel => 'Session guidance';

  @override
  String get sessionDetailSupportNotesLabel => 'Notes';

  @override
  String get supportSessionStatusPlanned => 'Planned';

  @override
  String get supportSessionStatusCompleted => 'Completed';

  @override
  String get supportSessionStatusSkipped => 'Skipped';

  @override
  String get sessionDetailTargetRangeLabel => 'Target pace range';

  @override
  String get sessionDetailEffortCueLabel => 'Effort cue';

  @override
  String sessionDetailTargetAtLeastValue(String value, String unit) {
    return 'At least $value $unit';
  }

  @override
  String sessionDetailTargetAtMostValue(String value, String unit) {
    return 'At most $value $unit';
  }

  @override
  String get sessionDetailTargetGuidanceNote =>
      'These pace targets are guidance before the run starts. Live pace feedback and alerts appear once your run is active.';

  @override
  String sessionPhaseEasyRunWarmDuration(int minutes) {
    return '$minutes min';
  }

  @override
  String get sessionPhaseEasyRunWarmNote =>
      'Brisk walk + light dynamic leg swings';

  @override
  String sessionPhaseEasyRunMainDuration(int minutes) {
    return '$minutes min';
  }

  @override
  String get sessionPhaseEasyRunMainNote =>
      'Conversational pace · Zone 2 · keep it relaxed';

  @override
  String sessionPhaseEasyRunCoolDuration(int minutes) {
    return '$minutes min';
  }

  @override
  String get sessionPhaseEasyRunCoolNote =>
      'Walk it out · light static stretches';

  @override
  String sessionPhaseIntervalsWarmDuration(int minutes) {
    return '$minutes min';
  }

  @override
  String get sessionPhaseIntervalsWarmNote =>
      'Easy jog · strides at the end to prime the legs';

  @override
  String sessionPhaseIntervalsMainDuration(int minutes) {
    return '$minutes min';
  }

  @override
  String sessionPhaseIntervalsMainNote(int reps, String repDistance) {
    return '$reps × $repDistance at hard effort · RPE 8–9';
  }

  @override
  String sessionPhaseIntervalsMainRecovery(int recoverySeconds) {
    return '$recoverySeconds s easy jog recovery between each rep';
  }

  @override
  String sessionPhaseStridesDuration(int reps, int seconds) {
    return '$reps × $seconds s';
  }

  @override
  String get sessionPhaseStridesNote =>
      'Fast but relaxed · smooth form, not a sprint';

  @override
  String sessionPhaseStridesRecovery(int recoverySeconds) {
    return '$recoverySeconds s easy walk or jog between strides';
  }

  @override
  String sessionPhaseIntervalsCoolDuration(int minutes) {
    return '$minutes min';
  }

  @override
  String get sessionPhaseIntervalsCoolNote =>
      'Easy jog → walk · full-body stretch';

  @override
  String sessionPhaseLongRunWarmDuration(int minutes) {
    return '$minutes min';
  }

  @override
  String get sessionPhaseLongRunWarmNote =>
      'Very easy jog · ease into the effort';

  @override
  String sessionPhaseLongRunMainDuration(int minutes) {
    return '$minutes min';
  }

  @override
  String get sessionPhaseLongRunMainNote =>
      'Steady easy effort · Zone 2 · stay comfortable throughout';

  @override
  String sessionPhaseLongRunCoolDuration(int minutes) {
    return '$minutes min';
  }

  @override
  String get sessionPhaseLongRunCoolNote =>
      'Walk to finish · thorough stretch · refuel';

  @override
  String sessionPhaseRecoveryRunWarmDuration(int minutes) {
    return '$minutes min';
  }

  @override
  String get sessionPhaseRecoveryRunWarmNote => 'Gentle walk to get moving';

  @override
  String sessionPhaseRecoveryRunMainDuration(int minutes) {
    return '$minutes min';
  }

  @override
  String get sessionPhaseRecoveryRunMainNote =>
      'Very easy conversational pace · no watch pressure';

  @override
  String sessionPhaseRecoveryRunCoolDuration(int minutes) {
    return '$minutes min';
  }

  @override
  String get sessionPhaseRecoveryRunCoolNote => 'Walk · foam roll if available';

  @override
  String sessionPhaseTempoRunWarmDuration(int minutes) {
    return '$minutes min';
  }

  @override
  String get sessionPhaseTempoRunWarmNote => 'Easy jog · build pace gradually';

  @override
  String sessionPhaseTempoRunMainDuration(int minutes) {
    return '$minutes min';
  }

  @override
  String get sessionPhaseTempoRunMainNote =>
      'Comfortably hard effort · Zone 3–4';

  @override
  String sessionPhaseTempoRunCoolDuration(int minutes) {
    return '$minutes min';
  }

  @override
  String get sessionPhaseTempoRunCoolNote =>
      'Easy jog → walk · stretch thoroughly';

  @override
  String get logSessionTitle => 'Log Session';

  @override
  String get logSessionPlannedSession => 'Planned Session';

  @override
  String get logSessionSessionName => 'Morning Intervals';

  @override
  String get logSessionDurationLabel => 'DURATION';

  @override
  String get logSessionActiveTime => 'Active time';

  @override
  String get logSessionDistanceLabel => 'DISTANCE';

  @override
  String get logSessionMinUnit => 'min';

  @override
  String get logSessionKmUnit => 'km';

  @override
  String get logSessionPaceValue => '7:31 / km pace';

  @override
  String logSessionAveragePaceSubtitle(String pace, String unit) {
    return '$pace / $unit pace';
  }

  @override
  String get logSessionHowDidItFeel => 'How did it feel?';

  @override
  String get logSessionEasy => 'Easy';

  @override
  String get logSessionModerate => 'Moderate';

  @override
  String get logSessionHard => 'Hard';

  @override
  String get logSessionVeryHard => 'Very Hard';

  @override
  String get logSessionBodyCheck => 'Body check';

  @override
  String get logSessionNotes => 'Notes';

  @override
  String get logSessionOptional => '(Optional)';

  @override
  String get logSessionNotesHint => 'How did the run go?';

  @override
  String get logSessionSaveButton => 'Save Session';

  @override
  String get activeRunTitle => 'Active Run';

  @override
  String get activeRunDemoTracking => 'Demo tracking';

  @override
  String get activeRunCurrentPace => 'CURRENT PACE';

  @override
  String get activeRunGuidancePace => 'GUIDANCE PACE';

  @override
  String get activeRunNotificationTargetShort => 'Target';

  @override
  String get activeRunNotificationDistanceShort => 'Dist';

  @override
  String get activeRunNotificationPaceShort => 'Pace';

  @override
  String get activeRunElapsed => 'ELAPSED';

  @override
  String get activeRunTimeUnit => 'time';

  @override
  String get activeRunDistance => 'DISTANCE';

  @override
  String get activeRunDistanceTitle => 'Distance';

  @override
  String get activeRunCurrentPaceShort => 'Pace';

  @override
  String get activeRunAveragePace => 'AVG PACE';

  @override
  String get activeRunTarget => 'TARGET';

  @override
  String get activeRunPause => 'Pause';

  @override
  String get activeRunResume => 'Resume';

  @override
  String get activeRunFinish => 'Finish';

  @override
  String activeRunPlannedSummary(
    String plannedDuration,
    String plannedDistance,
  ) {
    return '$plannedDuration · $plannedDistance';
  }

  @override
  String activeRunPlannedDuration(String plannedDuration) {
    return '$plannedDuration';
  }

  @override
  String activeRunPlannedDistance(String plannedDistance) {
    return '$plannedDistance';
  }

  @override
  String get activeRunPlannedFallback => 'Guided run';

  @override
  String get activeRunGuidanceEasy => 'Keep it conversational and relaxed.';

  @override
  String get activeRunGuidanceLong =>
      'Settle into a steady rhythm and protect the finish.';

  @override
  String get activeRunGuidanceProgression =>
      'Start controlled, then build effort one phase at a time.';

  @override
  String get activeRunGuidanceIntervals =>
      'Run the fast blocks with intent, then recover fully.';

  @override
  String get activeRunGuidanceHills =>
      'Drive the climb, recover on the way back down.';

  @override
  String get activeRunGuidanceFartlek =>
      'Use surges when ready, then return to easy running.';

  @override
  String get activeRunGuidanceTempo => 'Hold a strong pace you can control.';

  @override
  String get activeRunGuidanceThreshold =>
      'Stay firm but smooth. Do not sprint.';

  @override
  String get activeRunGuidanceRacePace =>
      'Lock into goal pace and keep the effort even.';

  @override
  String get activeRunGuidanceRecovery =>
      'Keep this easy enough to feel better afterward.';

  @override
  String get activeRunEaseOff => 'Ease off';

  @override
  String get activeRunEaseOffFirm => 'Ease off now';

  @override
  String get activeRunPickUp => 'Pick it up';

  @override
  String get activeRunOnTarget => 'On target';

  @override
  String get activeRunPaceSettling => 'Settling pace signal';

  @override
  String activeRunTargetRange(String range) {
    return 'Target $range';
  }

  @override
  String get activeRunPush => 'Push';

  @override
  String get activeRunRecover => 'Recover';

  @override
  String get activeRunSurge => 'Surge';

  @override
  String get activeRunEasyBlock => 'Easy';

  @override
  String get activeRunTargetFast => 'Fast';

  @override
  String get activeRunTargetClimb => 'Climb';

  @override
  String get activeRunTargetTempo => 'Tempo';

  @override
  String get activeRunTargetThreshold => 'Threshold';

  @override
  String get activeRunTargetRace => 'Race pace';

  @override
  String get activeRunTargetEasy => 'Easy';

  @override
  String get activeRunTargetSteady => 'Steady';

  @override
  String get activeRunTargetBuild => 'Build';

  @override
  String get activeRunTargetSurges => 'Surges';

  @override
  String get activeRunTargetPaceUnit => 'pace';

  @override
  String get activeRunTargetEffortUnit => 'effort';

  @override
  String get activeRunHillFocusTitle => 'Hill repeat focus';

  @override
  String get activeRunIntervalFocusTitle => 'Interval focus';

  @override
  String get activeRunCurrentBlock => 'Current block';

  @override
  String get activeRunClimb => 'Climb';

  @override
  String get activeRunFastRep => 'Fast rep';

  @override
  String get activeRunStride => 'Stride';

  @override
  String get activeRunRecovery => 'Recovery';

  @override
  String get activeRunRep => 'Rep';

  @override
  String activeRunBlockRemaining(String remaining) {
    return '$remaining remaining';
  }

  @override
  String activeRunNextBlock(String block) {
    return 'Next: $block';
  }

  @override
  String get activeRunUpNext => 'UP NEXT';

  @override
  String get activeRunProgressionFocusTitle => 'Progression phases';

  @override
  String get activeRunSteadyBlock => 'Steady';

  @override
  String get activeRunStrongBlock => 'Strong';

  @override
  String get activeRunPaceFocusTitle => 'Pace control';

  @override
  String get activeRunControl => 'Control';

  @override
  String get activeRunPaceFocusFooter => 'Stay smooth inside the target band.';

  @override
  String get activeRunLongFocusTitle => 'Long run focus';

  @override
  String get activeRunFocus => 'Focus';

  @override
  String get activeRunReminder => 'Reminder';

  @override
  String get activeRunFuel => 'Fuel';

  @override
  String get activeRunLongFocusFooter =>
      'Sip water and check effort before the next mile.';

  @override
  String get activeRunRecoveryFocusTitle => 'Recovery focus';

  @override
  String get activeRunEasyFocusTitle => 'Easy run focus';

  @override
  String get activeRunRelaxed => 'Relaxed';

  @override
  String get activeRunRecoveryFocusFooter =>
      'The goal is fresh legs, not a faster split.';

  @override
  String get activeRunEasyFocusFooter =>
      'You should be able to speak in full sentences.';

  @override
  String get activeRunFartlekFocusTitle => 'Fartlek control';

  @override
  String get activeRunEndSurge => 'End surge';

  @override
  String get activeRunStartSurge => 'Start surge';

  @override
  String get preRunTitle => 'Pre-run Check';

  @override
  String get preRunHeading => 'How are you feeling?';

  @override
  String get preRunSubtitle =>
      'Quick check to make sure today\'s interval session is still the right move.';

  @override
  String get preRunLegsQuestion => 'How do your legs feel today?';

  @override
  String get preRunFresh => 'Fresh';

  @override
  String get preRunNormal => 'Normal';

  @override
  String get preRunHeavy => 'Heavy';

  @override
  String get preRunPainQuestion => 'Any pain right now?';

  @override
  String get preRunNone => 'None';

  @override
  String get preRunMildDiscomfort => 'Mild discomfort';

  @override
  String get preRunModeratePain => 'Moderate pain';

  @override
  String get preRunSharpPain => 'Sharp pain';

  @override
  String get preRunSleepQuestion => 'How was your sleep?';

  @override
  String get preRunGreat => 'Great';

  @override
  String get preRunOkay => 'Okay';

  @override
  String get preRunPoor => 'Poor';

  @override
  String get preRunReadinessQuestion => 'Are you ready for this session?';

  @override
  String get preRunLetsGo => 'Let\'s go';

  @override
  String get preRunNotFullyReady => 'Not fully ready';

  @override
  String get preRunContinue => 'Continue';

  @override
  String get preRunWorkoutPreviewTitle => 'Today\'s Workout';

  @override
  String preRunWorkoutPreviewWarmUp(String duration) {
    return 'Warm-up $duration';
  }

  @override
  String preRunWorkoutPreviewStrides(
    int reps,
    int seconds,
    int recoverySeconds,
  ) {
    return '$reps × ${seconds}s strides · ${recoverySeconds}s recovery';
  }

  @override
  String preRunWorkoutPreviewMain(String duration) {
    return 'Main $duration';
  }

  @override
  String preRunWorkoutPreviewCoolDown(String duration) {
    return 'Cool-down $duration';
  }

  @override
  String preRunWorkoutPreviewRepeat(int reps, String work, String recovery) {
    return '$reps × $work work · $recovery recovery';
  }

  @override
  String preRunWorkoutPreviewDurationMinutes(int minutes) {
    return '$minutes min';
  }

  @override
  String preRunWorkoutPreviewDurationSeconds(int seconds) {
    return '$seconds s';
  }

  @override
  String preRunWorkoutPreviewDistanceMeters(int meters) {
    return '$meters m';
  }

  @override
  String get preRunWorkoutPreviewOpenDuration => 'open';

  @override
  String get workoutGuidanceTodaysPrescription => 'Today\'s Prescription';

  @override
  String get workoutGuidancePaceEffort => 'Effort Guide';

  @override
  String get workoutGuidanceCoachCues => 'Coach Notes';

  @override
  String get workoutGuidanceFocus => 'Focus';

  @override
  String get workoutGuidanceFocusEasyRun =>
      'Keep it conversational and smooth.';

  @override
  String get workoutGuidanceFocusRecoveryRun =>
      'Very easy, fresh, and controlled.';

  @override
  String get workoutGuidanceFocusLongRun =>
      'Build duration steadily and stay patient all the way.';

  @override
  String get workoutGuidanceFocusProgressionRun =>
      'Start easy and nudge the effort up by block.';

  @override
  String get workoutGuidanceFocusIntervals =>
      'Run the hard reps hard, then recover deliberately.';

  @override
  String get workoutGuidanceFocusHillRepeats =>
      'Drive hard uphill, then reset on the way down.';

  @override
  String get workoutGuidanceFocusFartlek =>
      'Surge with purpose, then return smooth.';

  @override
  String get workoutGuidanceFocusTempoRun =>
      'Protect tempo control; hold steady effort.';

  @override
  String get workoutGuidanceFocusThresholdRun =>
      'Stay strong but repeatable through each rep.';

  @override
  String get workoutGuidanceFocusRacePaceRun =>
      'Keep rhythm, keep form, and stay in control.';

  @override
  String get workoutGuidanceFocusRaceDay =>
      'Trust your plan and execute calmly.';

  @override
  String get workoutGuidanceFocusRestDay =>
      'No run today: recover, hydrate, and move easy.';

  @override
  String get workoutGuidanceFocusCrossTraining =>
      'Keep effort controlled and movement crisp.';

  @override
  String get workoutGuidanceWhyItMatters => 'Why it matters';

  @override
  String get workoutGuidanceDistanceBased => 'Distance-based';

  @override
  String workoutGuidanceEstimatedDurationRange(int minMinutes, int maxMinutes) {
    return '$minMinutes-$maxMinutes min';
  }

  @override
  String workoutGuidanceDistanceBasedWithEstimate(
    String distanceBased,
    String durationRange,
  ) {
    return '$distanceBased · est. $durationRange';
  }

  @override
  String get workoutGuidanceZoneRecovery => 'Recovery / Zone 1 feel';

  @override
  String get workoutGuidanceZoneEasy => 'Easy / Zone 2 feel';

  @override
  String get workoutGuidanceZoneLongRun => 'Long run / Zone 2 feel';

  @override
  String get workoutGuidanceZoneSteady => 'Steady / Zone 2-3 feel';

  @override
  String get workoutGuidanceZoneTempo => 'Tempo / Zone 3-4 feel';

  @override
  String get workoutGuidanceZoneThreshold => 'Threshold / Zone 4 feel';

  @override
  String get workoutGuidanceZoneRacePace => 'Race pace / race feel';

  @override
  String get workoutGuidanceZoneInterval => 'Fast / Zone 5 feel';

  @override
  String get workoutGuidanceFirm => 'Firm';

  @override
  String get workoutGuidanceCueGentle => 'Gentle';

  @override
  String get workoutGuidanceCueConversational => 'Conversational';

  @override
  String get workoutGuidanceCueControlled => 'Controlled';

  @override
  String get workoutGuidanceCueComposed => 'Strong but composed';

  @override
  String get workoutGuidanceCueFast => 'Fast, not frantic';

  @override
  String get workoutGuidancePhaseEasyJog => 'Easy jog';

  @override
  String get workoutGuidancePhaseEasyLongRun => 'Easy long run';

  @override
  String get workoutGuidancePhaseSteadyRun => 'Steady running';

  @override
  String get workoutGuidancePhaseTempoRun => 'Controlled strong running';

  @override
  String get workoutGuidancePhaseThresholdRun => 'Hard but repeatable';

  @override
  String get workoutGuidancePhaseRaceRhythm => 'Race rhythm';

  @override
  String get workoutGuidancePhaseFastRelaxed => 'Fast but relaxed';

  @override
  String get workoutGuidancePhaseRecovery => 'Very easy jog';

  @override
  String get workoutGuidancePhaseSmoothSurges => 'Smooth surges';

  @override
  String get workoutGuidancePhaseControlledReps => 'Controlled reps';

  @override
  String get workoutGuidancePhaseStrongUphill => 'Strong uphill repeats';

  @override
  String get workoutGuidanceEffortEasy => 'Easy';

  @override
  String get workoutGuidanceEffortLongRun => 'Long run';

  @override
  String get workoutGuidanceEffortSteady => 'Steady surge';

  @override
  String get workoutGuidanceEffortTempo => 'Tempo';

  @override
  String get workoutGuidanceEffortThreshold => 'Threshold';

  @override
  String get workoutGuidanceEffortRacePace => 'Race pace';

  @override
  String get workoutGuidanceEffortFast => 'Fast';

  @override
  String get workoutGuidanceEffortRecovery => 'Recovery';

  @override
  String get workoutGuidanceBeginnerCueEasy =>
      'You should be able to talk normally';

  @override
  String get workoutGuidanceBeginnerCueLongRun =>
      'Comfortable and patient from start to finish';

  @override
  String get workoutGuidanceBeginnerCueSteady =>
      'Controlled, quick legs, not racing';

  @override
  String get workoutGuidanceBeginnerCueTempo => 'Strong but controlled';

  @override
  String get workoutGuidanceBeginnerCueThreshold =>
      'Hard, focused, and still repeatable';

  @override
  String get workoutGuidanceBeginnerCueRacePace =>
      'Settle into goal-race rhythm';

  @override
  String get workoutGuidanceBeginnerCueFast => 'Fast, relaxed, not frantic';

  @override
  String get workoutGuidanceBeginnerCueRecovery =>
      'Gentle jog, get ready for the next rep';

  @override
  String workoutGuidanceFastPart(String guidance) {
    return 'Fast part: $guidance';
  }

  @override
  String workoutGuidanceRecoveryPart(String guidance) {
    return 'Recovery: $guidance';
  }

  @override
  String workoutGuidancePaceDetail(String pace) {
    return 'Pace: $pace';
  }

  @override
  String workoutGuidanceFeelDetail(String feel) {
    return 'Feel: $feel';
  }

  @override
  String workoutGuidancePaceRange(String label, String paceRange, String cue) {
    return '$label · $paceRange · $cue';
  }

  @override
  String workoutGuidanceEffortOnly(String label, String cue) {
    return '$label · $cue';
  }

  @override
  String get workoutGuidanceOpenMeasure => 'Open';

  @override
  String workoutGuidanceRepeatMeasure(int reps, String work, String recovery) {
    return '$reps x $work · $recovery recovery';
  }

  @override
  String get workoutGuidanceDefaultHow =>
      'Follow each block in order and keep the effort controlled.';

  @override
  String workoutGuidanceWhyForSession(String sessionType) {
    return 'This $sessionType builds fitness with a clear purpose while keeping the workload intentional.';
  }

  @override
  String get workoutOptionsTitle => 'Workout Options';

  @override
  String get workoutOptionsSkipWorkout => 'Skip Workout';

  @override
  String get workoutOptionsSkipWorkoutDescription =>
      'Removes this session from this week schedule';

  @override
  String get workoutOptionsRestoreWorkout => 'Restore Workout';

  @override
  String get workoutOptionsRestoreWorkoutDescription =>
      'Put this session back on the schedule';

  @override
  String get fullPlanTitle => 'Full Plan';

  @override
  String get trainingHistoryTitle => 'Training History';

  @override
  String get fullPlanNote =>
      'This is your estimated full plan. It may change over time based on your progress and training adjustments.';

  @override
  String get fullPlanWeeksLabel => 'WEEKS';

  @override
  String get fullPlanDistanceLabel => 'DISTANCE';

  @override
  String get fullPlanRunsLabel => 'RUNS';

  @override
  String fullPlanWeekLabel(int number) {
    return 'Week $number';
  }

  @override
  String get fullPlanCurrentBadge => 'CURRENT';

  @override
  String get fullPlanCompletedBadge => 'DONE';

  @override
  String get fullPlanUpcomingBadge => 'UPCOMING';

  @override
  String get fullPlanScheduleLabel => 'SCHEDULE';

  @override
  String get planNotReadyMessage => 'Your plan is being prepared';

  @override
  String get planNotReadyRetry => 'Retry';

  @override
  String get phaseBase => 'Base';

  @override
  String get phaseBuild => 'Build';

  @override
  String get phaseSpecific => 'Specific';

  @override
  String get phasePeak => 'Peak';

  @override
  String get phaseTaperRace => 'Taper';

  @override
  String get activeRunGpsTrackingNotificationTitle => 'Tracking Run';

  @override
  String get activeRunGpsTrackingNotificationBody =>
      'StrivIQ is recording your run';

  @override
  String get gpsRequiredTitle => 'GPS Required';

  @override
  String get gpsRequiredBody =>
      'This workout has distance-based blocks and requires GPS to track your progress. Please enable location services to start this workout.';

  @override
  String get gpsWaitForSignal => 'Waiting for GPS signal';

  @override
  String get gpsWeakSignal => 'Weak GPS signal';

  @override
  String get gpsLostSignal => 'GPS signal lost';

  @override
  String get gpsAcquiringTitle => 'Acquiring';

  @override
  String get gpsWeakTitle => 'Weak Signal';

  @override
  String get gpsEnableLocationServices => 'Enable Location Services';

  @override
  String get gpsLostTitle => 'Signal Lost';

  @override
  String get activeRunEndRun => 'End Run';

  @override
  String get activeRunEndRunConfirmBody =>
      'Ending your run will save the session and take you to the summary screen.';

  @override
  String get activeRunTimerOnlyLabel => 'Timer only';

  @override
  String get activeRunStatusTitle => 'Status';

  @override
  String get activeRunPausedStatusLabel => 'Paused';

  @override
  String get activeRunTrackingStatusLabel => 'Tracking';

  @override
  String get preRunOpenSettings => 'Open Settings';

  @override
  String get preRunEnableLocationServices => 'Enable Location Services';

  @override
  String get preRunTimerOnlyMode => 'Timer-only Mode';

  @override
  String get locationServiceDisabledTitle => 'Location Services Disabled';

  @override
  String get locationServiceDisabledBody =>
      'Please enable location services to track your run with GPS.';

  @override
  String get locationPermissionDeniedTitle => 'Location Permission Denied';

  @override
  String get locationPermissionDeniedBody =>
      'Location permission is required to track your run. Please grant permission in Settings.';

  @override
  String get activeRunGpsLostAutoPauseTitle => 'GPS Signal Lost';

  @override
  String get activeRunGpsLostAutoPauseBody =>
      'GPS signal was lost. Your run has been auto-paused. Tap Resume to continue when GPS recovers, or End Run to finish now.';

  @override
  String get activeRunGpsLostWarningTitle => 'GPS Signal Weak';

  @override
  String get activeRunGpsLostWarningBody =>
      'GPS signal is weak. Distance tracking is paused but your timer is still running.';

  @override
  String get activeRunWaitForGps => 'Wait for GPS';

  @override
  String get activeRunDismiss => 'Dismiss';

  @override
  String get activeRunTimerOnlyRestrictionTitle => 'Timer-Only Not Supported';

  @override
  String get allowAlwaysLocationTitle => 'Allow Always Location';

  @override
  String get allowAlwaysLocationBody =>
      'To track your distance-based run while the app is in the background, please allow Always location access in Settings.';

  @override
  String get allowAlwaysLocationOpenSettings => 'Open Settings';

  @override
  String get adaptationReviewTitle => 'Coach Review';

  @override
  String get adaptationReviewSubtitle =>
      'Your recent training response is ready to review.';

  @override
  String get adaptationNoReviewTitle => 'No coach review yet';

  @override
  String get adaptationNoReviewBody =>
      'Generate a weekly review when this week has enough training feedback.';

  @override
  String get adaptationGenerateReview => 'Generate Review';

  @override
  String get adaptationReviewChanges => 'Review Changes';

  @override
  String get adaptationKeepOriginal => 'Keep Original Plan';

  @override
  String get adaptationApplyChanges => 'Apply Changes';

  @override
  String get adaptationPlanDiffTitle => 'Plan Changes';

  @override
  String get adaptationWeeklySnapshot => 'Weekly Snapshot';

  @override
  String get adaptationSessionsLabel => 'Sessions';

  @override
  String get adaptationRecoveryLabel => 'Recovery';

  @override
  String get adaptationPainLabel => 'Pain';

  @override
  String adaptationCompletedSessions(int completed, int planned) {
    return '$completed of $planned sessions';
  }

  @override
  String adaptationDistanceProgress(String completed, String planned) {
    return '$completed / $planned';
  }

  @override
  String adaptationRecoveryFlags(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count recovery flags',
      one: '1 recovery flag',
      zero: 'No recovery flags',
    );
    return '$_temp0';
  }

  @override
  String adaptationPainFlags(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count pain flags',
      one: '1 pain flag',
      zero: 'No pain flags',
    );
    return '$_temp0';
  }

  @override
  String get adaptationNoChanges => 'No session changes proposed.';

  @override
  String adaptationBeforeAfter(String before, String after) {
    return '$before → $after';
  }

  @override
  String get adaptationHistoryTitle => 'Coach Adjustments';

  @override
  String get adaptationHistoryEmpty => 'No plan adjustments yet.';

  @override
  String get adaptationHomeCardTitle => 'Coach check';

  @override
  String get adaptationHomePendingBody => 'A weekly plan review is ready.';

  @override
  String get adaptationHomeTriggerBody =>
      'Your week has enough feedback for a coach review.';

  @override
  String get adaptationActionError =>
      'We couldn’t complete that coach action. Try again.';

  @override
  String get adaptationSummaryOnTrack => 'You are on track this week.';

  @override
  String get adaptationSummaryTooAggressive =>
      'This week looked slightly aggressive.';

  @override
  String get adaptationSummaryRecoveryNeeded =>
      'Recovery should come first this week.';

  @override
  String get adaptationSummaryScheduleMismatch =>
      'Your schedule did not match the plan.';

  @override
  String get adaptationSummaryTooEasy => 'This week looked manageable.';

  @override
  String get adaptationSummaryInsufficientData =>
      'There is not enough feedback to change the plan yet.';

  @override
  String get adaptationSummaryFailed =>
      'The coach review could not safely update the plan.';

  @override
  String get adaptationReasonPainReported => 'Pain was reported.';

  @override
  String get adaptationReasonHighEffortRecovery =>
      'Effort and recovery signals were elevated.';

  @override
  String get adaptationReasonMissedSessions =>
      'Several sessions were missed or skipped.';

  @override
  String get adaptationReasonOnTrack => 'Training response matched the plan.';

  @override
  String get adaptationReasonInsufficientData =>
      'More completed sessions are needed.';

  @override
  String get adaptationReasonNoChange => 'The plan can stay unchanged.';

  @override
  String get adaptationReasonGenerationFailed =>
      'The review fell back to a safe no-change recommendation.';

  @override
  String get adaptationPatchNoChange => 'No change';

  @override
  String get adaptationPatchReduceSession => 'Reduce session';

  @override
  String get adaptationPatchReplaceSession => 'Replace session';

  @override
  String get adaptationPatchMoveSession => 'Move session';

  @override
  String get adaptationPatchShortenLongRun => 'Shorten long run';

  @override
  String get adaptationPatchRepeatWeek => 'Repeat week';

  @override
  String get adaptationPatchProgressSlightly => 'Progress slightly';

  @override
  String get adaptationStatusPending => 'Pending';

  @override
  String get adaptationStatusAccepted => 'Applied';

  @override
  String get adaptationStatusDismissed => 'Dismissed';

  @override
  String get adaptationStatusFailed => 'Failed';

  @override
  String get editGoalFormTitle => 'Edit Goal';

  @override
  String get editGoalFormSubtitle =>
      'Update the race you are already training for. Your completed progress stays intact.';

  @override
  String get editGoalDistanceSection => 'Race distance';

  @override
  String get editGoalFixedDateSection => 'Fixed race date';

  @override
  String get editGoalPreviewChanges => 'Preview changes';

  @override
  String get editGoalPreviewLoading => 'Building your updated plan preview…';

  @override
  String get editGoalRetry => 'Try again';

  @override
  String get editGoalErrorAuth => 'Sign in again to edit your goal.';

  @override
  String get editGoalErrorInvalid => 'Check the goal details and try again.';

  @override
  String get editGoalErrorTimeout => 'The preview took too long. Try again.';

  @override
  String get editGoalErrorStale =>
      'Your active plan changed. Generate a fresh preview.';

  @override
  String get editGoalErrorExpired =>
      'This preview expired. Generate a fresh one.';

  @override
  String get editGoalErrorConflict => 'This preview can no longer be applied.';

  @override
  String get editGoalErrorParse => 'We could not read the updated plan.';

  @override
  String get editGoalErrorGeneric => 'Something went wrong. Try again.';

  @override
  String get editGoalPreviewTitle => 'Review Goal Changes';

  @override
  String get editGoalComparisonSection => 'Goal comparison';

  @override
  String get editGoalCurrentLabel => 'Current';

  @override
  String get editGoalProposedLabel => 'Proposed';

  @override
  String get editGoalNoFixedDate => 'No fixed date';

  @override
  String get editGoalWarningShortNoticeTitle => 'Short preparation window';

  @override
  String get editGoalWarningShortNoticeBody =>
      'Your race is within 4 weeks. The plan will prioritize a safer build and taper.';

  @override
  String get editGoalImpactSection => 'Plan impact';

  @override
  String get editGoalAddedDetailsSection => 'Added workouts';

  @override
  String get editGoalRemovedDetailsSection => 'Removed workouts';

  @override
  String get editGoalChangedDetailsSection => 'Changed workouts';

  @override
  String editGoalPreservedCount(int count) {
    return '$count sessions preserved';
  }

  @override
  String editGoalAddedCount(int count) {
    return '$count sessions added';
  }

  @override
  String editGoalRemovedCount(int count) {
    return '$count sessions removed';
  }

  @override
  String editGoalChangedCount(int count) {
    return '$count sessions changed';
  }

  @override
  String editGoalTotalWeeks(int count) {
    return '$count total weeks';
  }

  @override
  String editGoalEndsOn(String date) {
    return 'Ends $date';
  }

  @override
  String get editGoalScheduleSection => 'Proposed schedule';

  @override
  String editGoalWeekLabel(int week) {
    return 'Week $week';
  }

  @override
  String editGoalSessionLine(String date, String session) {
    return '$date · $session';
  }

  @override
  String get editGoalApplyChanges => 'Apply changes';

  @override
  String get editGoalKeepCurrent => 'Keep current goal';

  @override
  String get editGoalFreshPreview => 'Generate a fresh preview';

  @override
  String get editGoalPreviewExpired =>
      'This preview has expired and cannot be applied.';

  @override
  String get editGoalCurrentGoalLabel => 'Your current goal';

  @override
  String get editGoalWhatChangedTitle => 'What changed?';

  @override
  String get editGoalWhatChangedSubtitle =>
      'Choose only the parts of your goal you want to update.';

  @override
  String get editGoalChangeDistanceTitle => 'Race distance';

  @override
  String get editGoalChangeDistanceSubtitle =>
      'Train for a different race distance.';

  @override
  String get editGoalChangeDateTitle => 'Race date';

  @override
  String get editGoalChangeDateSubtitle =>
      'Move, add, or remove your race date.';

  @override
  String get editGoalDiscard => 'Discard changes';

  @override
  String get editGoalDetailsTitle => 'Update your goal';

  @override
  String get editGoalDetailsSubtitle =>
      'We will build a new plan around these changes while keeping your completed progress.';

  @override
  String get editGoalHasDate => 'I have a date';

  @override
  String get editGoalNoDate => 'No fixed date';

  @override
  String get editGoalNoDateNote =>
      'We will use a standard build without a race-specific taper.';

  @override
  String get editGoalUpdatedSincePreview =>
      'Your active plan changed, so this preview will be rebuilt from the latest plan.';

  @override
  String get editGoalDatePastError => 'Choose today or a future race date.';

  @override
  String get editGoalFitnessCheckTitle => 'Let’s ground this in your running';

  @override
  String get editGoalFitnessCheckSubtitle =>
      'We need one recent hard effort before we estimate this goal. You can use a recent run, enter a result, or schedule a benchmark.';

  @override
  String get editGoalRecommendedResult => 'Suggested recent results';

  @override
  String get editGoalOtherOptions => 'Other options';

  @override
  String get editGoalEnterResult => 'Enter a recent result';

  @override
  String get editGoalEnterResultSubtitle =>
      'Add a recent hard running effort you trust.';

  @override
  String get editGoalScheduleBenchmark => 'Schedule a benchmark';

  @override
  String get editGoalScheduleBenchmarkSubtitle =>
      'Choose a safe date for a separate fitness check.';

  @override
  String get editGoalManualResultSubtitle =>
      'Use a recent hard effort. This sets an estimate range; it does not change your workout paces directly.';

  @override
  String get editGoalResultDistance => 'Distance';

  @override
  String get editGoalResultDistanceHint => 'Kilometers, for example 5';

  @override
  String get editGoalResultTime => 'Time';

  @override
  String get editGoalResultTimeHint => 'HH:MM:SS';

  @override
  String get editGoalResultDate => 'When did you run it?';

  @override
  String get editGoalHardEffortQuestion => 'Was this a hard, sustained effort?';

  @override
  String get editGoalResultValidation =>
      'Enter a positive distance, a time in HH:MM:SS, and the date of a hard effort.';

  @override
  String get editGoalUseResult => 'Use this result';

  @override
  String get editGoalBenchmarkTitle => 'Schedule a fitness check';

  @override
  String get editGoalBenchmarkFiveKExplanation =>
      'A controlled 5K gives us the clearest current fitness signal. This is separate from your training plan.';

  @override
  String get editGoalBenchmarkOneKExplanation =>
      'A controlled 1K is the safer short fitness check right now. This is separate from your training plan.';

  @override
  String get editGoalSafeDatesLabel => 'Recommended dates';

  @override
  String get editGoalNoSafeDates =>
      'There are no safe benchmark dates in this plan right now. Enter a recent result instead.';

  @override
  String get editGoalBenchmarkPlanNote =>
      'Scheduling this does not add or replace a session in your active plan.';

  @override
  String get editGoalScheduleAssessmentButton => 'Schedule fitness check';

  @override
  String get editGoalInProgressTitle => 'Fitness check scheduled';

  @override
  String get editGoalInProgressSubtitle =>
      'Your current plan stays unchanged. Add the result when you have completed it to continue editing your goal.';

  @override
  String get editGoalEnterAssessmentResult => 'Enter fitness check result';

  @override
  String get editGoalUseAnotherResult => 'Use another recent result';

  @override
  String editGoalSuggestedActivity(String date, String distance, String time) {
    return '$date · $distance km in $time';
  }

  @override
  String get editGoalUseThisActivity => 'Use this result';

  @override
  String get editGoalBenchmarkFiveK => '5K fitness check';

  @override
  String get editGoalBenchmarkOneK => '1K fitness check';

  @override
  String get editGoalAssessmentScheduled =>
      'Scheduled separately from your plan';

  @override
  String get editGoalEstimateSection => 'Estimated finish range';

  @override
  String editGoalEstimatedFinishRange(String faster, String slower) {
    return '$faster to $slower';
  }

  @override
  String editGoalEstimateConfidence(String confidence) {
    return '$confidence confidence from your recent evidence';
  }

  @override
  String get editGoalConfidenceHigh => 'High';

  @override
  String get editGoalConfidenceMedium => 'Medium';

  @override
  String get editGoalConfidenceLimited => 'Limited';

  @override
  String get editGoalEvidenceUsed => 'Evidence used';

  @override
  String get editGoalEvidenceManualRecentHardResult =>
      'Recent hard running result';

  @override
  String get editGoalEvidenceCompletedAssessment => 'Completed fitness check';

  @override
  String get editGoalNextTwoWeeks => 'Your next two weeks';

  @override
  String get editGoalFullProposedPlan => 'View the rest of the proposed plan';

  @override
  String get editGoalWarningRaceWeekTitle => 'Race-week plan';

  @override
  String get editGoalWarningRaceWeekBody =>
      'With less than a week to go, the update focuses on recovery, a short shakeout, and race-day guidance.';

  @override
  String get editGoalWarningReadinessGapTitle => 'Readiness check';

  @override
  String get editGoalWarningReadinessGapBody =>
      'The plan keeps the build conservative while your recent training catches up with this goal.';

  @override
  String get editGoalWarningLimitedEvidenceTitle => 'Limited evidence';

  @override
  String get editGoalWarningLimitedEvidenceBody =>
      'Your estimated range is intentionally wide until we have more recent hard-effort data.';

  @override
  String get editGoalWarningNoFixedDateTitle => 'Flexible timing';

  @override
  String get editGoalWarningNoFixedDateBody =>
      'This plan uses a standard build and does not schedule a race-specific taper.';

  @override
  String get editGoalSuccessTitle => 'Your updated plan is ready';

  @override
  String get editGoalSuccessSubtitle =>
      'Your completed progress is preserved. The new plan starts from your next unfinished session.';

  @override
  String editGoalProgressPreserved(int count) {
    return '$count completed or skipped sessions preserved';
  }

  @override
  String editGoalNextWorkout(String date, String workout) {
    return 'Next workout: $date · $workout';
  }

  @override
  String get editGoalViewPlan => 'View plan';

  @override
  String get changeScheduleTitle => 'Change schedule';

  @override
  String changeScheduleStepProgress(int step, int total) {
    return 'Step $step of $total';
  }

  @override
  String get changeScheduleAvailabilityTitle => 'When can you run?';

  @override
  String get changeScheduleAvailabilitySubtitle =>
      'Choose the days you can realistically train and, if useful, add a time limit.';

  @override
  String get changeScheduleAvailableDays => 'Available days';

  @override
  String changeScheduleRunningDays(int count) {
    return '$count running days each week';
  }

  @override
  String get changeScheduleAvailable => 'Available';

  @override
  String get changeScheduleUnavailable => 'Unavailable';

  @override
  String changeScheduleDayToggleSemantics(String day, String availability) {
    return '$day: $availability';
  }

  @override
  String get changeScheduleDurationCap => 'Time limit';

  @override
  String get changeScheduleNoCap => 'No limit';

  @override
  String changeScheduleCapMinutes(int minutes) {
    return '$minutes min';
  }

  @override
  String changeScheduleCapChoiceSemantics(String day, String cap) {
    return '$day time limit: $cap';
  }

  @override
  String get changeScheduleStepContinue => 'Continue';

  @override
  String get changeScheduleStepBack => 'Back';

  @override
  String get changeScheduleLongRunTitle => 'Long run preferences';

  @override
  String get changeScheduleLongRunSubtitle =>
      'Choose a primary long-run day and an optional backup day.';

  @override
  String get changeSchedulePrimaryLongRun => 'Primary long-run day';

  @override
  String get changeScheduleBackupLongRun => 'Backup long-run day';

  @override
  String get changeScheduleNoBackup => 'No backup day';

  @override
  String get changeScheduleSameDayTitle => 'Run and strength on the same day';

  @override
  String get changeScheduleSameDaySeparate => 'Separate sessions';

  @override
  String get changeScheduleSameDaySeparateSubtitle =>
      'A run and strength session can share a day.';

  @override
  String get changeScheduleSameDayAvoid => 'Avoid the same day';

  @override
  String get changeScheduleSameDayAvoidSubtitle =>
      'Keep run and strength sessions on different days when possible.';

  @override
  String changeScheduleOptionSemantics(String label, String state) {
    return '$label: $state';
  }

  @override
  String get changeScheduleSelected => 'Selected';

  @override
  String get changeScheduleNotSelected => 'Not selected';

  @override
  String get changeScheduleReviewTitle => 'Review your schedule';

  @override
  String get changeScheduleReviewSubtitle =>
      'Choose when the updated schedule should take effect, then preview the changes.';

  @override
  String get changeScheduleEffectiveWeek => 'Take effect';

  @override
  String get changeScheduleEffectiveCurrent => 'This week';

  @override
  String get changeScheduleEffectiveCurrentSubtitle =>
      'Apply the changes from the current training week.';

  @override
  String get changeScheduleEffectiveNext => 'Next week';

  @override
  String get changeScheduleEffectiveNextSubtitle =>
      'Keep this week as it is and activate the change next week.';

  @override
  String changeScheduleReviewAvailability(String days) {
    return 'Available days: $days';
  }

  @override
  String changeScheduleReviewLongRun(String day) {
    return 'Long run: $day';
  }

  @override
  String changeScheduleReviewBackup(String day) {
    return 'Backup: $day';
  }

  @override
  String changeScheduleReviewSameDay(String preference) {
    return 'Run and strength: $preference';
  }

  @override
  String get changeSchedulePreview => 'Preview changes';

  @override
  String get changeSchedulePreviewing => 'Building your schedule preview…';

  @override
  String get changeScheduleLoading => 'Loading your schedule…';

  @override
  String get changeScheduleLoadingSubtitle =>
      'We are preparing your current schedule.';

  @override
  String get changeSchedulePreviewTitle => 'Schedule preview';

  @override
  String changeScheduleEffectiveDate(String date) {
    return 'Effective $date';
  }

  @override
  String get changeSchedulePreviewWarnings => 'Things to know';

  @override
  String get changeSchedulePreviewImpacts => 'Planned changes';

  @override
  String get changeSchedulePreviewChangeSummary => 'Change summary';

  @override
  String changeSchedulePreviewGoalImpact(
    int moved,
    int shortened,
    int removed,
    int split,
  ) {
    return '$moved moved · $shortened shortened · $removed removed · $split split';
  }

  @override
  String changeSchedulePreviewCandidateSessions(int count) {
    return '$count sessions in the proposed plan';
  }

  @override
  String get changeSchedulePreviewNoWarnings => 'No additional warnings.';

  @override
  String get changeSchedulePreviewNoImpacts =>
      'No workouts need to move or change.';

  @override
  String get changeScheduleWarningLongRunBackup =>
      'Some long runs may use your backup day.';

  @override
  String get changeScheduleWarningShortenedForTimeCap =>
      'Some workouts may be shortened to fit your time limits.';

  @override
  String get changeScheduleWarningRemovedForConstraints =>
      'Some workouts may be removed because the new schedule is too constrained.';

  @override
  String get changeScheduleWarningImmutablePreserved =>
      'Completed or in-progress workouts stay unchanged.';

  @override
  String get changeScheduleWarningOneRun =>
      'At least one week may have only one running day.';

  @override
  String get changeScheduleWarningConstraintsNotFullySupported =>
      'Not every preference can be met in every week.';

  @override
  String get changeScheduleWarningFallback =>
      'This schedule has an additional consideration.';

  @override
  String get changeScheduleImpactMove =>
      'A workout moves to another available day.';

  @override
  String get changeScheduleImpactLongRunBackup =>
      'A long run uses the backup day.';

  @override
  String get changeScheduleImpactShortenedForTimeCap =>
      'A workout is shortened to fit a time limit.';

  @override
  String get changeScheduleImpactRemovedForConstraints =>
      'A workout becomes a rest day because of the new constraints.';

  @override
  String get changeScheduleImpactSplitForFrequency =>
      'A workout is split to support your selected running days.';

  @override
  String get changeScheduleImpactFallback =>
      'A workout changes to fit the new schedule.';

  @override
  String get changeScheduleApplyNow => 'Apply this week';

  @override
  String get changeScheduleSchedule => 'Schedule for next week';

  @override
  String get changeScheduleUndo => 'Undo';

  @override
  String get changeScheduleCancel => 'Cancel scheduled change';

  @override
  String get changeScheduleActivateDue => 'Activate schedule now';

  @override
  String get changeScheduleDone => 'Done';

  @override
  String get changeScheduleApplying => 'Updating your schedule…';

  @override
  String get changeScheduleApplyingAccept => 'Applying your schedule changes…';

  @override
  String get changeScheduleApplyingSchedule => 'Scheduling your changes…';

  @override
  String get changeScheduleApplyingCancel => 'Cancelling the scheduled change…';

  @override
  String get changeScheduleApplyingActivate =>
      'Activating your scheduled change…';

  @override
  String get changeScheduleApplyingUndo => 'Undoing your schedule change…';

  @override
  String get changeScheduleAcceptedTitle => 'Your schedule has been updated';

  @override
  String get changeScheduleAcceptedSubtitle =>
      'Your new schedule is active for this training week.';

  @override
  String get changeScheduleScheduledTitle =>
      'Your schedule change is scheduled';

  @override
  String get changeScheduleScheduledSubtitle =>
      'This week stays the same. Your new schedule will take effect next week.';

  @override
  String get changeScheduleScheduledDueSubtitle =>
      'Your scheduled change is ready to activate.';

  @override
  String changeScheduleScheduledFor(String date) {
    return 'Scheduled for $date';
  }

  @override
  String changeSchedulePreviouslyScheduledFor(String date) {
    return 'Previously scheduled for $date';
  }

  @override
  String get changeScheduleCancelledTitle => 'Scheduled change cancelled';

  @override
  String get changeScheduleCancelledSubtitle =>
      'Your current schedule will stay in place.';

  @override
  String get changeScheduleActivatedTitle => 'Scheduled change activated';

  @override
  String get changeScheduleActivatedSubtitle =>
      'Your new availability is now active.';

  @override
  String get changeScheduleUndoneTitle => 'Schedule change undone';

  @override
  String get changeScheduleUndoneSubtitle =>
      'Your previous schedule has been restored.';

  @override
  String get changeScheduleFailureTitle => 'We could not update your schedule';

  @override
  String get changeScheduleErrorAuth =>
      'Sign in again, then try changing your schedule.';

  @override
  String get changeScheduleErrorInvalidInput =>
      'Check your schedule choices and try again.';

  @override
  String get changeScheduleErrorTimeout =>
      'The schedule request took too long. Return and try again.';

  @override
  String get changeScheduleErrorStale =>
      'Your plan changed while this request was open. Reload to use the latest plan.';

  @override
  String get changeScheduleErrorExpired =>
      'This schedule preview expired. Return to review and create a new preview.';

  @override
  String get changeScheduleErrorConflict =>
      'This schedule change conflicts with your latest plan. Reload and review it again.';

  @override
  String get changeScheduleErrorParse =>
      'We could not read the schedule response. Reload and try again.';

  @override
  String get changeScheduleErrorGeneric =>
      'Something went wrong while updating your schedule.';

  @override
  String get changeScheduleReload => 'Reload schedule';

  @override
  String get changeScheduleReturnToReview => 'Return to review';

  @override
  String get changeScheduleReturnToScheduled => 'Return to scheduled change';

  @override
  String get changeScheduleReturnToUpdated => 'Return to updated schedule';

  @override
  String get changeScheduleRebased =>
      'Your saved draft was updated to match the latest plan. Review it before continuing.';

  @override
  String get changeScheduleComparisonTitle => 'Schedule comparison';

  @override
  String get changeScheduleComparisonCurrentWeek => 'Current week';

  @override
  String get changeScheduleComparisonUpdatedWeek => 'Updated week';

  @override
  String get changeScheduleComparisonRest => 'Rest';

  @override
  String get changeScheduleComparisonNoSession => 'No session';

  @override
  String get changeScheduleComparisonLongRun => 'Long run';

  @override
  String changeScheduleComparisonDaySemantics(
    String weekday,
    String date,
    String session,
  ) {
    return '$weekday, $date: $session';
  }

  @override
  String changeScheduleComparisonDurationMinutes(String minutes) {
    return '$minutes min';
  }

  @override
  String changeScheduleComparisonDurationHours(String hours) {
    return '$hours hr';
  }

  @override
  String changeScheduleComparisonDurationHoursAndMinutes(
    String hours,
    String minutes,
  ) {
    return '$hours hr $minutes min';
  }

  @override
  String changeScheduleComparisonDistance(String distance, String unit) {
    return '$distance $unit';
  }

  @override
  String get changeScheduleUpdatedPreferences => 'Updated preferences';

  @override
  String changeScheduleUpdatedAvailability(String days) {
    return 'Available days: $days';
  }

  @override
  String changeScheduleUpdatedLongRun(String day) {
    return 'Long run: $day';
  }

  @override
  String changeScheduleUpdatedBackup(String day) {
    return 'Backup: $day';
  }

  @override
  String changeScheduleUpdatedSameDay(String preference) {
    return 'Run and strength: $preference';
  }

  @override
  String get changeScheduleUpdatedTimeCaps => 'Time limits';

  @override
  String changeScheduleUpdatedTimeCap(String day, String cap) {
    return '$day: $cap';
  }

  @override
  String get changeScheduleComparisonSessionDetailSeparator => ', ';

  @override
  String get changeScheduleComparisonSessionListSeparator => '; ';

  @override
  String canonicalCopyTimeHours(int hours) {
    return '$hours h';
  }

  @override
  String canonicalCopyTimeHoursMinutes(int hours, int minutes) {
    return '$hours h $minutes min';
  }

  @override
  String canonicalCopyTimeHoursMinutesSeconds(
    int hours,
    int minutes,
    int seconds,
  ) {
    return '$hours h $minutes min $seconds s';
  }

  @override
  String canonicalCopyTimeMinutes(int minutes) {
    return '$minutes min';
  }

  @override
  String canonicalCopyTimeMinutesSeconds(int minutes, int seconds) {
    return '$minutes min $seconds s';
  }

  @override
  String canonicalCopyTimeSeconds(int seconds) {
    return '$seconds s';
  }

  @override
  String get coachCueRestDay => 'Rest today. Let recovery do its work.';

  @override
  String get coachCueCrossTraining =>
      'Keep cross-training light and leave your legs fresh.';

  @override
  String coachCueEasy(int durationMinutes) {
    return 'Run $durationMinutes min at an easy, conversational effort.';
  }

  @override
  String coachCueEasyWithStrides(int strideReps, int strideSeconds) {
    return 'Run easy, then add $strideReps × $strideSeconds-second relaxed strides.';
  }

  @override
  String coachCueRecovery(int durationMinutes) {
    return 'Keep this $durationMinutes-minute run very easy to absorb the work.';
  }

  @override
  String coachCueLongRun(int durationMinutes) {
    return 'Settle in for $durationMinutes minutes at a patient, sustainable effort.';
  }

  @override
  String coachCueShortLongRun(int durationMinutes) {
    return 'Keep this shortened long run to $durationMinutes minutes and finish fresh.';
  }

  @override
  String coachCueProgression(int durationMinutes) {
    return 'Build gradually across $durationMinutes minutes; finish stronger, not strained.';
  }

  @override
  String coachCueTempo(int durationMinutes) {
    return 'Hold a controlled, comfortably hard rhythm for $durationMinutes minutes.';
  }

  @override
  String coachCueThreshold(int durationMinutes) {
    return 'Stay strong and repeatable for $durationMinutes minutes around threshold effort.';
  }

  @override
  String coachCueIntervals(
    int intervalReps,
    String intervalRepDistanceMeters,
    int intervalRecoverySeconds,
  ) {
    return '$intervalReps × $intervalRepDistanceMeters with $intervalRecoverySeconds s easy recovery. Keep each rep controlled.';
  }

  @override
  String coachCueHillRepeats(int intervalReps) {
    return 'Run $intervalReps hill repeats with powerful, controlled form.';
  }

  @override
  String coachCueFartlek(int durationMinutes) {
    return 'Use $durationMinutes minutes of smooth surges; recover fully between changes of pace.';
  }

  @override
  String coachCueRacePace(int durationMinutes) {
    return 'Practice race rhythm for $durationMinutes minutes while keeping form relaxed.';
  }

  @override
  String coachCueSharpener(
    int intervalReps,
    String intervalRepDistanceMeters,
    int intervalRecoverySeconds,
  ) {
    return '$intervalReps × $intervalRepDistanceMeters to sharpen the legs; take $intervalRecoverySeconds s easy recovery.';
  }

  @override
  String get coachCueClubRun =>
      'Treat the club run as today’s planned session and keep the effort appropriate.';

  @override
  String get coachCueProtectedClubRun =>
      'Keep this protected club run within its planned effort; do not turn it into an extra hard day.';

  @override
  String get raceGuidanceRaceDayExecutionFiveK =>
      'Start controlled for the first kilometer, then build into your 5K effort.';

  @override
  String get raceGuidanceRaceDayExecutionTenK =>
      'Settle into controlled 10K rhythm early; race the final third with intent.';

  @override
  String get raceGuidanceRaceDayExecutionHalfMarathon =>
      'Run the opening miles patiently, then commit to your half-marathon rhythm.';

  @override
  String get raceGuidanceRaceDayExecutionMarathon =>
      'Protect the early miles, fuel on schedule, and let your marathon effort build late.';

  @override
  String get raceGuidanceRaceDayExecutionOther =>
      'Start controlled, settle into rhythm, and finish with your strongest sustainable effort.';

  @override
  String raceGuidanceWarmupFiveK(int warmupMinutes) {
    return 'Warm up for $warmupMinutes min: easy jog, drills, then a few relaxed strides.';
  }

  @override
  String raceGuidanceWarmupTenK(int warmupMinutes) {
    return 'Warm up for $warmupMinutes min: easy jog and light strides to feel ready.';
  }

  @override
  String raceGuidanceWarmupHalfMarathon(int warmupMinutes) {
    return 'Warm up for $warmupMinutes min: easy movement, mobility, and a few short pickups.';
  }

  @override
  String raceGuidanceWarmupMarathon(int warmupMinutes) {
    return 'Warm up for $warmupMinutes min: stay easy and save energy for the race.';
  }

  @override
  String raceGuidanceWarmupOther(int warmupMinutes) {
    return 'Warm up for $warmupMinutes min: easy movement and a few controlled pickups.';
  }

  @override
  String raceGuidanceTargetTime(
    String primaryTargetSec,
    String stretchTargetSec,
  ) {
    return 'Aim for $primaryTargetSec; $stretchTargetSec is your stretch target.';
  }

  @override
  String raceGuidanceTargetTimePrimaryOnly(String primaryTargetSec) {
    return 'Aim for $primaryTargetSec.';
  }

  @override
  String get raceGuidanceTargetByEffort =>
      'Race by effort: controlled early, steady through the middle, and stronger late.';

  @override
  String get raceGuidanceSplitEven =>
      'Aim for even effort and even splits. Save a little for the last segment.';

  @override
  String get raceGuidanceSplitRolling =>
      'Run the climbs by effort, recover smoothly on descents, and avoid chasing pace.';

  @override
  String get raceGuidanceSplitHilly =>
      'Stay patient uphill, use the descents with control, and race by effort.';

  @override
  String get raceGuidanceSplitByEffort =>
      'Run by effort: controlled early, steady through the middle, and stronger late.';

  @override
  String get raceGuidanceWhenToPressFiveK =>
      'Begin to press after halfway if your form and breathing remain controlled.';

  @override
  String get raceGuidanceWhenToPressTenK =>
      'Assess at halfway, then press from the final third if you can stay composed.';

  @override
  String get raceGuidanceWhenToPressHalfMarathon =>
      'Wait until the final 5 km before pressing, unless effort is clearly sustainable.';

  @override
  String get raceGuidanceWhenToPressMarathon =>
      'Stay patient until late; only press after fueling and effort both remain under control.';

  @override
  String get raceGuidanceWhenToPressOther =>
      'Press only when your form is stable and the effort remains sustainable.';

  @override
  String get raceGuidanceWhatToAvoidFiveK =>
      'Avoid going out too fast or responding to every early surge.';

  @override
  String get raceGuidanceWhatToAvoidTenK =>
      'Avoid forcing pace in the opening kilometers; keep early effort controlled.';

  @override
  String get raceGuidanceWhatToAvoidHalfMarathon =>
      'Avoid chasing pace on hills or spending energy before the final third.';

  @override
  String get raceGuidanceWhatToAvoidMarathon =>
      'Avoid surging early, skipping fuel, or trying to bank time.';

  @override
  String get raceGuidanceWhatToAvoidOther =>
      'Avoid early surges and any effort you cannot sustain to the finish.';

  @override
  String get raceGuidanceCoachingNotesFiveK =>
      'Trust your speed: stay relaxed early and use your kick when it matters.';

  @override
  String get raceGuidanceCoachingNotesTenK =>
      'Keep your rhythm simple: controlled early, committed late.';

  @override
  String get raceGuidanceCoachingNotesHalfMarathon =>
      'Be patient, fuel calmly, and let your durable rhythm carry you late.';

  @override
  String get raceGuidanceCoachingNotesMarathon =>
      'Respect the distance: fuel, stay patient, and make decisions late.';

  @override
  String get raceGuidanceCoachingNotesOther =>
      'Trust the plan, stay composed, and adjust only for what the course gives you.';

  @override
  String get raceGuidanceSleepNotes =>
      'Prioritize a calm routine and a full night of sleep before race day.';

  @override
  String get raceGuidanceFuelingFiveK =>
      'Fuel normally before the start; no mid-race fueling is needed.';

  @override
  String get raceGuidanceFuelingTenK =>
      'Fuel normally before the start; focus on a familiar pre-race meal.';

  @override
  String raceGuidanceFuelingHalfMarathon(int fuelingIntervalMinutes) {
    return 'Take fuel every $fuelingIntervalMinutes min and use the plan you practiced.';
  }

  @override
  String raceGuidanceFuelingMarathon(int fuelingIntervalMinutes) {
    return 'Begin fueling early, then take fuel every $fuelingIntervalMinutes min.';
  }

  @override
  String raceGuidanceFuelingOther(int fuelingIntervalMinutes) {
    return 'Take fuel every $fuelingIntervalMinutes min if your practiced race plan calls for it.';
  }

  @override
  String get raceGuidanceHydrationFlat =>
      'Sip to thirst and take regular small drinks at aid stations.';

  @override
  String get raceGuidanceHydrationRolling =>
      'Take small drinks consistently, especially before longer climbs.';

  @override
  String get raceGuidanceHydrationHilly =>
      'Drink early and consistently; climbs can make dehydration feel worse.';

  @override
  String get raceGuidanceHydrationUnknown =>
      'Use your practiced hydration plan and adjust for conditions.';

  @override
  String get raceGuidanceTaperFiveK =>
      'Keep the taper light: short easy runs, relaxed strides, and plenty of sleep.';

  @override
  String get raceGuidanceTaperTenK =>
      'Reduce volume, keep a little rhythm, and arrive eager to race.';

  @override
  String get raceGuidanceTaperHalfMarathon =>
      'Protect fresh legs: reduce volume, keep routines calm, and prioritize sleep.';

  @override
  String get raceGuidanceTaperMarathon =>
      'Keep the taper conservative: protect sleep, fuel well, and avoid extra fatigue.';

  @override
  String get raceGuidanceTaperOther =>
      'Reduce unnecessary fatigue and keep race-week routines simple.';

  @override
  String get raceGuidanceWeatherCourseFlat =>
      'Check the forecast, dress for the conditions, and use the flat course to hold steady effort.';

  @override
  String get raceGuidanceWeatherCourseRolling =>
      'Check the forecast and let effort—not pace—guide the hills.';

  @override
  String get raceGuidanceWeatherCourseHilly =>
      'Study the climbs and descents, then plan effort rather than chasing pace.';

  @override
  String get raceGuidanceWeatherCourseUnknown =>
      'Check the forecast and course details, then adjust effort on race day.';
}
