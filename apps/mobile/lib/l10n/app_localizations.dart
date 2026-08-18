import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_en.dart';
import 'app_localizations_es.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations? of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations);
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[
    Locale('en'),
    Locale('es'),
  ];

  /// App name
  ///
  /// In en, this message translates to:
  /// **'StrivIQ'**
  String get appTitle;

  /// Short English language code shown on the toggle
  ///
  /// In en, this message translates to:
  /// **'EN'**
  String get languageCodeEN;

  /// Short Spanish language code shown on the toggle
  ///
  /// In en, this message translates to:
  /// **'ES'**
  String get languageCodeES;

  /// Tagline shown on the splash screen
  ///
  /// In en, this message translates to:
  /// **'Train smarter. Run stronger.'**
  String get splashTagline;

  /// Main heading on the welcome screen
  ///
  /// In en, this message translates to:
  /// **'Welcome to StrivIQ'**
  String get welcomeTitle;

  /// Subtitle on the welcome screen
  ///
  /// In en, this message translates to:
  /// **'Your personal running coach. Build a plan tailored to your goals, fitness level, and schedule.'**
  String get welcomeSubtitle;

  /// First feature bullet on welcome screen
  ///
  /// In en, this message translates to:
  /// **'Personalized training plans'**
  String get welcomeFeature1;

  /// Second feature bullet on welcome screen
  ///
  /// In en, this message translates to:
  /// **'AI-powered progression'**
  String get welcomeFeature2;

  /// Third feature bullet on welcome screen
  ///
  /// In en, this message translates to:
  /// **'Flexible scheduling'**
  String get welcomeFeature3;

  /// Primary CTA button on welcome screen and sign up screen
  ///
  /// In en, this message translates to:
  /// **'Create Account'**
  String get createAccount;

  /// Log in button label
  ///
  /// In en, this message translates to:
  /// **'Log In'**
  String get logIn;

  /// Heading on the log in screen
  ///
  /// In en, this message translates to:
  /// **'Welcome back'**
  String get logInTitle;

  /// Subtitle on the log in screen
  ///
  /// In en, this message translates to:
  /// **'Log in to continue your training.'**
  String get logInSubtitle;

  /// Email field label
  ///
  /// In en, this message translates to:
  /// **'Email'**
  String get emailLabel;

  /// Email field placeholder
  ///
  /// In en, this message translates to:
  /// **'you@example.com'**
  String get emailHint;

  /// Password field label
  ///
  /// In en, this message translates to:
  /// **'Password'**
  String get passwordLabel;

  /// Password field placeholder
  ///
  /// In en, this message translates to:
  /// **'Enter your password'**
  String get passwordHint;

  /// Forgot password link on log in screen
  ///
  /// In en, this message translates to:
  /// **'Forgot password?'**
  String get forgotPassword;

  /// Log in screen link to sign up
  ///
  /// In en, this message translates to:
  /// **'Don\'t have an account? Sign up'**
  String get dontHaveAccount;

  /// Heading on the sign up screen
  ///
  /// In en, this message translates to:
  /// **'Create your account'**
  String get signUpTitle;

  /// Subtitle on the sign up screen
  ///
  /// In en, this message translates to:
  /// **'Start building your personalized training plan.'**
  String get signUpSubtitle;

  /// Password hint on sign up screen
  ///
  /// In en, this message translates to:
  /// **'At least 6 characters'**
  String get passwordHintSignUp;

  /// Confirm password field label
  ///
  /// In en, this message translates to:
  /// **'Confirm Password'**
  String get confirmPasswordLabel;

  /// Confirm password field placeholder
  ///
  /// In en, this message translates to:
  /// **'Re-enter your password'**
  String get confirmPasswordHint;

  /// Sign up screen link to log in
  ///
  /// In en, this message translates to:
  /// **'Already have an account? Log in'**
  String get alreadyHaveAccount;

  /// Heading on the forgot password screen
  ///
  /// In en, this message translates to:
  /// **'Forgot password?'**
  String get forgotPasswordTitle;

  /// Subtitle on the forgot password screen
  ///
  /// In en, this message translates to:
  /// **'Enter your email and we\'ll send you a reset link.'**
  String get forgotPasswordSubtitle;

  /// Button on forgot password screen
  ///
  /// In en, this message translates to:
  /// **'Send Reset Link'**
  String get sendResetLink;

  /// Back link on forgot password screen
  ///
  /// In en, this message translates to:
  /// **'Back to Log In'**
  String get backToLogIn;

  /// Heading on the reset password screen
  ///
  /// In en, this message translates to:
  /// **'Set New Password'**
  String get resetPasswordTitle;

  /// New password field label on the reset password screen
  ///
  /// In en, this message translates to:
  /// **'New password'**
  String get resetPasswordNewPasswordLabel;

  /// Confirm new password field label on the reset password screen
  ///
  /// In en, this message translates to:
  /// **'Confirm new password'**
  String get resetPasswordConfirmPasswordLabel;

  /// Submit button on the reset password screen
  ///
  /// In en, this message translates to:
  /// **'Update Password'**
  String get resetPasswordButton;

  /// Loading label on the reset password screen while updating the password
  ///
  /// In en, this message translates to:
  /// **'Updating...'**
  String get resetPasswordUpdating;

  /// Loading label while creating an account
  ///
  /// In en, this message translates to:
  /// **'Creating account...'**
  String get authLoadingSignUp;

  /// Loading label while logging in
  ///
  /// In en, this message translates to:
  /// **'Logging in...'**
  String get authLoadingLogIn;

  /// Loading label while sending a password reset email
  ///
  /// In en, this message translates to:
  /// **'Sending reset link...'**
  String get authLoadingResetPassword;

  /// Loading label while signing out
  ///
  /// In en, this message translates to:
  /// **'Signing out...'**
  String get authLoadingSignOut;

  /// Loading label while deleting an account
  ///
  /// In en, this message translates to:
  /// **'Deleting account...'**
  String get authLoadingDeleteAccount;

  /// Loading label while starting Google OAuth sign-in
  ///
  /// In en, this message translates to:
  /// **'Opening Google...'**
  String get authLoadingGoogleSignIn;

  /// OAuth button label on the welcome screen
  ///
  /// In en, this message translates to:
  /// **'Continue with Google'**
  String get continueWithGoogle;

  /// Apple Sign-In button label on the welcome screen
  ///
  /// In en, this message translates to:
  /// **'Continue with Apple'**
  String get continueWithApple;

  /// Loading label while starting Apple Sign-In
  ///
  /// In en, this message translates to:
  /// **'Opening Apple...'**
  String get authLoadingAppleSignIn;

  /// Shown after sign up when email confirmation is required
  ///
  /// In en, this message translates to:
  /// **'Check your email to confirm your account.'**
  String get authSuccessCheckEmailForConfirmation;

  /// Shown after requesting a password reset email
  ///
  /// In en, this message translates to:
  /// **'Password reset email sent. Check your inbox.'**
  String get authSuccessPasswordResetSent;

  /// Generic auth error message
  ///
  /// In en, this message translates to:
  /// **'Something went wrong. Please try again.'**
  String get authErrorGeneric;

  /// Shown when Supabase rejects sign-in credentials
  ///
  /// In en, this message translates to:
  /// **'Incorrect email or password.'**
  String get authErrorInvalidCredentials;

  /// Shown when sign-up is attempted with an existing email
  ///
  /// In en, this message translates to:
  /// **'An account with this email already exists.'**
  String get authErrorEmailAlreadyRegistered;

  /// Shown when Supabase rejects a weak password
  ///
  /// In en, this message translates to:
  /// **'Password is too weak. Use at least 6 characters.'**
  String get authErrorWeakPassword;

  /// Shown when an email address is invalid
  ///
  /// In en, this message translates to:
  /// **'Enter a valid email address.'**
  String get authErrorInvalidEmail;

  /// Shown when sign-in is blocked until email confirmation
  ///
  /// In en, this message translates to:
  /// **'Confirm your email before logging in.'**
  String get authErrorEmailNotConfirmed;

  /// Shown when auth requests are temporarily rate limited
  ///
  /// In en, this message translates to:
  /// **'Too many attempts. Please wait and try again.'**
  String get authErrorTooManyRequests;

  /// Shown when the request appears to fail due to connectivity
  ///
  /// In en, this message translates to:
  /// **'Network error. Check your connection and try again.'**
  String get authErrorNetwork;

  /// Shown when auth actions are attempted without Supabase credentials
  ///
  /// In en, this message translates to:
  /// **'Authentication is not configured for this build.'**
  String get authErrorNotConfigured;

  /// Validation message when the email field is empty
  ///
  /// In en, this message translates to:
  /// **'Enter your email.'**
  String get authValidationEmailRequired;

  /// Validation message when the password field is empty
  ///
  /// In en, this message translates to:
  /// **'Enter your password.'**
  String get authValidationPasswordRequired;

  /// Validation message when the password is shorter than the minimum length
  ///
  /// In en, this message translates to:
  /// **'Use at least 6 characters.'**
  String get authValidationPasswordTooShort;

  /// Validation message when the confirm password field is empty
  ///
  /// In en, this message translates to:
  /// **'Confirm your password.'**
  String get authValidationConfirmPasswordRequired;

  /// Validation message when the password confirmation does not match
  ///
  /// In en, this message translates to:
  /// **'Passwords do not match.'**
  String get authValidationPasswordMismatch;

  /// Heading on the account setup screen
  ///
  /// In en, this message translates to:
  /// **'Account Setup'**
  String get accountSetupTitle;

  /// Subtitle on the account setup screen
  ///
  /// In en, this message translates to:
  /// **'Help us personalize your experience.'**
  String get accountSetupSubtitle;

  /// Section label on account setup screen
  ///
  /// In en, this message translates to:
  /// **'Preferred Units'**
  String get preferredUnits;

  /// Section label for elevation units on account setup screen
  ///
  /// In en, this message translates to:
  /// **'Elevation'**
  String get accountSetupShortDistanceUnits;

  /// Kilometers unit option
  ///
  /// In en, this message translates to:
  /// **'km'**
  String get unitKm;

  /// Miles unit option
  ///
  /// In en, this message translates to:
  /// **'mi'**
  String get unitMi;

  /// Meters unit option
  ///
  /// In en, this message translates to:
  /// **'m'**
  String get unitM;

  /// Feet unit option
  ///
  /// In en, this message translates to:
  /// **'ft'**
  String get unitFt;

  /// Section label on account setup screen
  ///
  /// In en, this message translates to:
  /// **'Gender'**
  String get genderLabel;

  /// Male gender option
  ///
  /// In en, this message translates to:
  /// **'Male'**
  String get genderMale;

  /// Female gender option
  ///
  /// In en, this message translates to:
  /// **'Female'**
  String get genderFemale;

  /// Other gender option
  ///
  /// In en, this message translates to:
  /// **'Other'**
  String get genderOther;

  /// Date of birth field label
  ///
  /// In en, this message translates to:
  /// **'Date of Birth'**
  String get dateOfBirthLabel;

  /// Date of birth field placeholder
  ///
  /// In en, this message translates to:
  /// **'DD / MM / YYYY'**
  String get dateOfBirthHint;

  /// Generic continue button label
  ///
  /// In en, this message translates to:
  /// **'Continue'**
  String get continueButton;

  /// Generic save changes button label
  ///
  /// In en, this message translates to:
  /// **'Save Changes'**
  String get saveChangesButton;

  /// Button label to save a new goal
  ///
  /// In en, this message translates to:
  /// **'Set Goal'**
  String get setGoalButton;

  /// Button label to accept reviewed settings changes
  ///
  /// In en, this message translates to:
  /// **'Accept Changes'**
  String get settingsAcceptChanges;

  /// Title for the settings goal review screen
  ///
  /// In en, this message translates to:
  /// **'Review Changes'**
  String get settingsReviewChangesTitle;

  /// Primary CTA on the settings plan-ready screen
  ///
  /// In en, this message translates to:
  /// **'View Plan'**
  String get settingsViewPlan;

  /// Subtitle for the settings goal review screen
  ///
  /// In en, this message translates to:
  /// **'Review your {flowLabel} details and training preferences before applying them.'**
  String settingsReviewChangesSubtitle(String flowLabel);

  /// Heading on the home screen
  ///
  /// In en, this message translates to:
  /// **'Your plan is ready!'**
  String get homeReady;

  /// Placeholder subtitle on the home screen
  ///
  /// In en, this message translates to:
  /// **'Home screen coming soon.'**
  String get homeComingSoon;

  /// Step counter displayed on onboarding screens, e.g. '1 / 9'
  ///
  /// In en, this message translates to:
  /// **'{step} / {total}'**
  String onboardingStep(int step, int total);

  /// Heading on the onboarding intro screen
  ///
  /// In en, this message translates to:
  /// **'Let\'s build your plan'**
  String get onboardingIntroTitle;

  /// Subtitle on the onboarding intro screen
  ///
  /// In en, this message translates to:
  /// **'Answer a few questions so we can create a training plan personalized to you. It takes about 3 minutes.'**
  String get onboardingIntroSubtitle;

  /// First bullet on onboarding intro screen
  ///
  /// In en, this message translates to:
  /// **'Your race goal and timeline'**
  String get onboardingIntroFeature1;

  /// Second bullet on onboarding intro screen
  ///
  /// In en, this message translates to:
  /// **'Fitness level and experience'**
  String get onboardingIntroFeature2;

  /// Third bullet on onboarding intro screen
  ///
  /// In en, this message translates to:
  /// **'Schedule and preferences'**
  String get onboardingIntroFeature3;

  /// Footer note on onboarding intro screen
  ///
  /// In en, this message translates to:
  /// **'9 short sections · You can edit answers later'**
  String get onboardingIntroFooter;

  /// CTA button on the onboarding intro screen
  ///
  /// In en, this message translates to:
  /// **'Let\'s Go'**
  String get letsGo;

  /// Heading on the onboarding Strava connect screen
  ///
  /// In en, this message translates to:
  /// **'Connect Strava'**
  String get onboardingStravaConnectTitle;

  /// Subtitle on the onboarding Strava connect screen
  ///
  /// In en, this message translates to:
  /// **'Import your recent running activity to prefill your fitness profile.'**
  String get onboardingStravaConnectSubtitle;

  /// Primary CTA on Strava connect screen
  ///
  /// In en, this message translates to:
  /// **'Connect Strava'**
  String get onboardingStravaConnectPrimary;

  /// Secondary CTA on Strava connect screen for manual flow
  ///
  /// In en, this message translates to:
  /// **'I don\'t use Strava — I\'ll answer a few questions'**
  String get onboardingStravaConnectSecondary;

  /// Attribution title shown in onboarding Strava connect screen
  ///
  /// In en, this message translates to:
  /// **'Powered by Strava'**
  String get onboardingStravaAttributionTitle;

  /// Attribution helper copy on Strava connect screen
  ///
  /// In en, this message translates to:
  /// **'We only use your recent running data to estimate your training starting point.'**
  String get onboardingStravaAttributionSubtitle;

  /// Small attribution text shown under Strava connect actions
  ///
  /// In en, this message translates to:
  /// **'Powered by Strava'**
  String get onboardingStravaPoweredBy;

  /// Heading on the temporary Strava analysis onboarding screen
  ///
  /// In en, this message translates to:
  /// **'Strava analysis ready'**
  String get onboardingStravaAnalysisTitle;

  /// Subtitle on the temporary Strava analysis onboarding screen
  ///
  /// In en, this message translates to:
  /// **'We reviewed your recent running data. Next, confirm the race target we\'ll use for your plan.'**
  String get onboardingStravaAnalysisSubtitle;

  /// No description provided for @onboardingStravaAnalysisProfileLabel.
  ///
  /// In en, this message translates to:
  /// **'Strava profile'**
  String get onboardingStravaAnalysisProfileLabel;

  /// No description provided for @onboardingStravaAnalysisProfileReady.
  ///
  /// In en, this message translates to:
  /// **'Strava data ready'**
  String get onboardingStravaAnalysisProfileReady;

  /// No description provided for @onboardingStravaAnalysisProfileReadyBody.
  ///
  /// In en, this message translates to:
  /// **'We\'ll build your plan from your actual running history. Your goal, schedule, and health details add the context Strava cannot know.'**
  String get onboardingStravaAnalysisProfileReadyBody;

  /// No description provided for @onboardingStravaAnalysisNoRuns.
  ///
  /// In en, this message translates to:
  /// **'No running activities found'**
  String get onboardingStravaAnalysisNoRuns;

  /// No description provided for @onboardingStravaAnalysisNoRunsBody.
  ///
  /// In en, this message translates to:
  /// **'We couldn\'t find a usable run in this Strava account yet. Add a run or continue with manual fitness details.'**
  String get onboardingStravaAnalysisNoRunsBody;

  /// No description provided for @onboardingStravaAnalysisWindow.
  ///
  /// In en, this message translates to:
  /// **'{fromDate} - {throughDate} · {runCount} runs'**
  String onboardingStravaAnalysisWindow(
    String fromDate,
    String throughDate,
    int runCount,
  );

  /// No description provided for @onboardingStravaAnalysisNoDataWindow.
  ///
  /// In en, this message translates to:
  /// **'No analysis window available'**
  String get onboardingStravaAnalysisNoDataWindow;

  /// No description provided for @onboardingStravaAnalysisTrainingBaseSection.
  ///
  /// In en, this message translates to:
  /// **'Training Base'**
  String get onboardingStravaAnalysisTrainingBaseSection;

  /// No description provided for @onboardingStravaAnalysisEnduranceSection.
  ///
  /// In en, this message translates to:
  /// **'Endurance'**
  String get onboardingStravaAnalysisEnduranceSection;

  /// No description provided for @onboardingStravaAnalysisSpeedSection.
  ///
  /// In en, this message translates to:
  /// **'Speed / Pace Zones'**
  String get onboardingStravaAnalysisSpeedSection;

  /// No description provided for @onboardingStravaAnalysisTerrainSection.
  ///
  /// In en, this message translates to:
  /// **'Terrain'**
  String get onboardingStravaAnalysisTerrainSection;

  /// No description provided for @onboardingStravaAnalysisRecoverySection.
  ///
  /// In en, this message translates to:
  /// **'Recovery / Guardrails'**
  String get onboardingStravaAnalysisRecoverySection;

  /// No description provided for @onboardingStravaAnalysisRaceTargetSection.
  ///
  /// In en, this message translates to:
  /// **'Race Target'**
  String get onboardingStravaAnalysisRaceTargetSection;

  /// No description provided for @onboardingStravaAnalysisPlanFocusSection.
  ///
  /// In en, this message translates to:
  /// **'Plan Focus'**
  String get onboardingStravaAnalysisPlanFocusSection;

  /// No description provided for @onboardingStravaAnalysisNoUsefulDataTitle.
  ///
  /// In en, this message translates to:
  /// **'Manual fitness details'**
  String get onboardingStravaAnalysisNoUsefulDataTitle;

  /// No description provided for @onboardingStravaAnalysisNoUsefulDataBody.
  ///
  /// In en, this message translates to:
  /// **'Answer a few fitness questions so we can build your starting point.'**
  String get onboardingStravaAnalysisNoUsefulDataBody;

  /// No description provided for @onboardingStravaAnalysisNoSectionData.
  ///
  /// In en, this message translates to:
  /// **'No data available for this section.'**
  String get onboardingStravaAnalysisNoSectionData;

  /// No description provided for @onboardingStravaAnalysisNoGuardrails.
  ///
  /// In en, this message translates to:
  /// **'No extra recovery limits detected.'**
  String get onboardingStravaAnalysisNoGuardrails;

  /// No description provided for @onboardingStravaAnalysisNoRaceTarget.
  ///
  /// In en, this message translates to:
  /// **'Manual race details needed.'**
  String get onboardingStravaAnalysisNoRaceTarget;

  /// No description provided for @onboardingStravaAnalysisEvidenceValue.
  ///
  /// In en, this message translates to:
  /// **'{value} · {date}'**
  String onboardingStravaAnalysisEvidenceValue(String value, String date);

  /// No description provided for @onboardingStravaAnalysisPaceRange.
  ///
  /// In en, this message translates to:
  /// **'{minPace}-{maxPace} {unit}'**
  String onboardingStravaAnalysisPaceRange(
    String minPace,
    String maxPace,
    String unit,
  );

  /// No description provided for @onboardingStravaAnalysisPaceSingle.
  ///
  /// In en, this message translates to:
  /// **'{pace} {unit}'**
  String onboardingStravaAnalysisPaceSingle(String pace, String unit);

  /// No description provided for @onboardingStravaAnalysisPerWeekValue.
  ///
  /// In en, this message translates to:
  /// **'{value} {unit}/week'**
  String onboardingStravaAnalysisPerWeekValue(String value, String unit);

  /// No description provided for @onboardingStravaAnalysisRunsPerWeekValue.
  ///
  /// In en, this message translates to:
  /// **'{value} runs/week'**
  String onboardingStravaAnalysisRunsPerWeekValue(String value);

  /// No description provided for @onboardingStravaAnalysisDaysValue.
  ///
  /// In en, this message translates to:
  /// **'{days} days'**
  String onboardingStravaAnalysisDaysValue(int days);

  /// No description provided for @onboardingStravaAnalysisRaceTargetValue.
  ///
  /// In en, this message translates to:
  /// **'{time} · {confidence}'**
  String onboardingStravaAnalysisRaceTargetValue(
    String time,
    String confidence,
  );

  /// No description provided for @onboardingStravaAnalysisRaceTargetStretch.
  ///
  /// In en, this message translates to:
  /// **'Stretch: {time}'**
  String onboardingStravaAnalysisRaceTargetStretch(String time);

  /// No description provided for @onboardingStravaAnalysisMetricWeeklyVolume.
  ///
  /// In en, this message translates to:
  /// **'Weekly volume'**
  String get onboardingStravaAnalysisMetricWeeklyVolume;

  /// No description provided for @onboardingStravaAnalysisMetricRunsPerWeek.
  ///
  /// In en, this message translates to:
  /// **'Runs per week'**
  String get onboardingStravaAnalysisMetricRunsPerWeek;

  /// No description provided for @onboardingStravaAnalysisMetricLongRun.
  ///
  /// In en, this message translates to:
  /// **'Longest recent run'**
  String get onboardingStravaAnalysisMetricLongRun;

  /// No description provided for @onboardingStravaAnalysisMetricLongestLayoff.
  ///
  /// In en, this message translates to:
  /// **'Longest layoff'**
  String get onboardingStravaAnalysisMetricLongestLayoff;

  /// No description provided for @onboardingStravaAnalysisMetricHardPace.
  ///
  /// In en, this message translates to:
  /// **'Hard pace marker'**
  String get onboardingStravaAnalysisMetricHardPace;

  /// No description provided for @onboardingStravaAnalysisMetricEasyPace.
  ///
  /// In en, this message translates to:
  /// **'Easy pace marker'**
  String get onboardingStravaAnalysisMetricEasyPace;

  /// No description provided for @onboardingStravaAnalysisMetricThresholdPace.
  ///
  /// In en, this message translates to:
  /// **'Threshold pace marker'**
  String get onboardingStravaAnalysisMetricThresholdPace;

  /// No description provided for @onboardingStravaAnalysisMetricRaceReference.
  ///
  /// In en, this message translates to:
  /// **'Race target reference'**
  String get onboardingStravaAnalysisMetricRaceReference;

  /// No description provided for @onboardingStravaAnalysisMetricTrainingSignal.
  ///
  /// In en, this message translates to:
  /// **'Training signal'**
  String get onboardingStravaAnalysisMetricTrainingSignal;

  /// No description provided for @onboardingStravaAnalysisPaceZoneRecovery.
  ///
  /// In en, this message translates to:
  /// **'Recovery'**
  String get onboardingStravaAnalysisPaceZoneRecovery;

  /// No description provided for @onboardingStravaAnalysisPaceZoneEasy.
  ///
  /// In en, this message translates to:
  /// **'Easy'**
  String get onboardingStravaAnalysisPaceZoneEasy;

  /// No description provided for @onboardingStravaAnalysisPaceZoneLongRun.
  ///
  /// In en, this message translates to:
  /// **'Long run'**
  String get onboardingStravaAnalysisPaceZoneLongRun;

  /// No description provided for @onboardingStravaAnalysisPaceZoneSteady.
  ///
  /// In en, this message translates to:
  /// **'Steady'**
  String get onboardingStravaAnalysisPaceZoneSteady;

  /// No description provided for @onboardingStravaAnalysisPaceZoneTempo.
  ///
  /// In en, this message translates to:
  /// **'Tempo'**
  String get onboardingStravaAnalysisPaceZoneTempo;

  /// No description provided for @onboardingStravaAnalysisPaceZoneThreshold.
  ///
  /// In en, this message translates to:
  /// **'Threshold'**
  String get onboardingStravaAnalysisPaceZoneThreshold;

  /// No description provided for @onboardingStravaAnalysisPaceZoneRace.
  ///
  /// In en, this message translates to:
  /// **'Race pace'**
  String get onboardingStravaAnalysisPaceZoneRace;

  /// No description provided for @onboardingStravaAnalysisPaceZoneIntervals.
  ///
  /// In en, this message translates to:
  /// **'Intervals'**
  String get onboardingStravaAnalysisPaceZoneIntervals;

  /// No description provided for @onboardingStravaAnalysisPaceZoneStrides.
  ///
  /// In en, this message translates to:
  /// **'Strides'**
  String get onboardingStravaAnalysisPaceZoneStrides;

  /// No description provided for @onboardingStravaAnalysisGuardrailLoadSpikeTitle.
  ///
  /// In en, this message translates to:
  /// **'Recent load spike'**
  String get onboardingStravaAnalysisGuardrailLoadSpikeTitle;

  /// No description provided for @onboardingStravaAnalysisGuardrailLoadSpikeBody.
  ///
  /// In en, this message translates to:
  /// **'Keep recovery days easy and frequent while the plan ramps up.'**
  String get onboardingStravaAnalysisGuardrailLoadSpikeBody;

  /// No description provided for @onboardingStravaAnalysisGuardrailDetrainingTitle.
  ///
  /// In en, this message translates to:
  /// **'Consistency first'**
  String get onboardingStravaAnalysisGuardrailDetrainingTitle;

  /// No description provided for @onboardingStravaAnalysisGuardrailDetrainingBody.
  ///
  /// In en, this message translates to:
  /// **'Build steady frequency before adding much intensity.'**
  String get onboardingStravaAnalysisGuardrailDetrainingBody;

  /// No description provided for @onboardingStravaAnalysisGuardrailLongLayoffTitle.
  ///
  /// In en, this message translates to:
  /// **'Recent layoff'**
  String get onboardingStravaAnalysisGuardrailLongLayoffTitle;

  /// No description provided for @onboardingStravaAnalysisGuardrailLongLayoffBody.
  ///
  /// In en, this message translates to:
  /// **'Increase volume gradually over the next block.'**
  String get onboardingStravaAnalysisGuardrailLongLayoffBody;

  /// No description provided for @onboardingStravaAnalysisGuardrailSparseDataTitle.
  ///
  /// In en, this message translates to:
  /// **'Sparse recent data'**
  String get onboardingStravaAnalysisGuardrailSparseDataTitle;

  /// No description provided for @onboardingStravaAnalysisGuardrailSparseDataBody.
  ///
  /// In en, this message translates to:
  /// **'Use effort cues when pace guidance is uncertain.'**
  String get onboardingStravaAnalysisGuardrailSparseDataBody;

  /// No description provided for @onboardingStravaAnalysisGuardrailPaceUncertaintyTitle.
  ///
  /// In en, this message translates to:
  /// **'Pace uncertainty'**
  String get onboardingStravaAnalysisGuardrailPaceUncertaintyTitle;

  /// No description provided for @onboardingStravaAnalysisGuardrailPaceUncertaintyBody.
  ///
  /// In en, this message translates to:
  /// **'Treat pace ranges as flexible until more runs support them.'**
  String get onboardingStravaAnalysisGuardrailPaceUncertaintyBody;

  /// No description provided for @onboardingStravaAnalysisGuardrailDataCollectionTitle.
  ///
  /// In en, this message translates to:
  /// **'More data needed'**
  String get onboardingStravaAnalysisGuardrailDataCollectionTitle;

  /// No description provided for @onboardingStravaAnalysisGuardrailDataCollectionBody.
  ///
  /// In en, this message translates to:
  /// **'Collect more consistent run data before relying on intensity targets.'**
  String get onboardingStravaAnalysisGuardrailDataCollectionBody;

  /// No description provided for @onboardingStravaAnalysisGuardrailFallbackTitle.
  ///
  /// In en, this message translates to:
  /// **'Recovery caution'**
  String get onboardingStravaAnalysisGuardrailFallbackTitle;

  /// No description provided for @onboardingStravaAnalysisGuardrailFallbackBody.
  ///
  /// In en, this message translates to:
  /// **'Use conservative recovery until we have clearer trends.'**
  String get onboardingStravaAnalysisGuardrailFallbackBody;

  /// No description provided for @onboardingStravaAnalysisPlanFocusDataCollection.
  ///
  /// In en, this message translates to:
  /// **'Collect more consistent runs before using Strava for target setting.'**
  String get onboardingStravaAnalysisPlanFocusDataCollection;

  /// No description provided for @onboardingStravaAnalysisPlanFocusRecoveryConsistency.
  ///
  /// In en, this message translates to:
  /// **'Lead with consistency and recovery before increasing training load.'**
  String get onboardingStravaAnalysisPlanFocusRecoveryConsistency;

  /// No description provided for @onboardingStravaAnalysisPlanFocusThresholdEndurance.
  ///
  /// In en, this message translates to:
  /// **'Build threshold strength while growing long-run endurance gradually.'**
  String get onboardingStravaAnalysisPlanFocusThresholdEndurance;

  /// No description provided for @onboardingStravaAnalysisPlanFocusEnduranceSpeed.
  ///
  /// In en, this message translates to:
  /// **'Balance endurance consistency with controlled speed development.'**
  String get onboardingStravaAnalysisPlanFocusEnduranceSpeed;

  /// No description provided for @onboardingStravaAnalysisPlanFocusFallback.
  ///
  /// In en, this message translates to:
  /// **'Build a steady base while we refine your plan signals.'**
  String get onboardingStravaAnalysisPlanFocusFallback;

  /// No description provided for @onboardingStravaAnalysisUseAction.
  ///
  /// In en, this message translates to:
  /// **'Use Strava Analysis'**
  String get onboardingStravaAnalysisUseAction;

  /// No description provided for @onboardingStravaAnalysisManualContinueAction.
  ///
  /// In en, this message translates to:
  /// **'Continue With Manual Details'**
  String get onboardingStravaAnalysisManualContinueAction;

  /// No description provided for @onboardingStravaAnalysisManualAction.
  ///
  /// In en, this message translates to:
  /// **'Use Manual Fitness Instead'**
  String get onboardingStravaAnalysisManualAction;

  /// No description provided for @onboardingStravaAnalysisDisconnectAction.
  ///
  /// In en, this message translates to:
  /// **'Disconnect Strava'**
  String get onboardingStravaAnalysisDisconnectAction;

  /// No description provided for @onboardingStravaAnalysisDisconnectError.
  ///
  /// In en, this message translates to:
  /// **'We couldn\'t disconnect Strava right now. Try again or continue with manual details.'**
  String get onboardingStravaAnalysisDisconnectError;

  /// Error shown when mock Strava connect fails
  ///
  /// In en, this message translates to:
  /// **'We couldn\'t connect to Strava right now. Try again or continue without Strava.'**
  String get onboardingStravaConnectError;

  /// Error shown when user denies Strava OAuth consent
  ///
  /// In en, this message translates to:
  /// **'Strava connection was canceled. You can try again or continue manually.'**
  String get onboardingStravaConnectDeniedError;

  /// Error shown when required Strava scopes are not granted
  ///
  /// In en, this message translates to:
  /// **'Strava access was missing required permissions. Please allow all requested permissions.'**
  String get onboardingStravaConnectMissingScopeError;

  /// Error shown when attempting Strava connect without an authenticated user
  ///
  /// In en, this message translates to:
  /// **'You need to be signed in to connect Strava.'**
  String get onboardingStravaConnectAuthRequiredError;

  /// Error shown when STRAVA_CLIENT_ID is not configured in app build
  ///
  /// In en, this message translates to:
  /// **'This build is missing Strava configuration.'**
  String get onboardingStravaConnectMissingClientIdError;

  /// Error shown when Strava OAuth callback state verification fails
  ///
  /// In en, this message translates to:
  /// **'We couldn\'t verify the Strava callback. Please try connecting again.'**
  String get onboardingStravaConnectStateError;

  /// Heading on the goal screen
  ///
  /// In en, this message translates to:
  /// **'What\'s your goal?'**
  String get goalTitle;

  /// Subtitle on the goal screen
  ///
  /// In en, this message translates to:
  /// **'Tell us what you\'re training for and what outcome you want.'**
  String get goalSubtitle;

  /// Section label for race selection on goal screen
  ///
  /// In en, this message translates to:
  /// **'Goal race'**
  String get goalRaceLabel;

  /// 5K race option label
  ///
  /// In en, this message translates to:
  /// **'5K'**
  String get race5K;

  /// 10K race option label
  ///
  /// In en, this message translates to:
  /// **'10K'**
  String get race10K;

  /// Half marathon race option label
  ///
  /// In en, this message translates to:
  /// **'Half Marathon'**
  String get raceHalfMarathon;

  /// Marathon race option label
  ///
  /// In en, this message translates to:
  /// **'Marathon'**
  String get raceMarathon;

  /// Other/custom race option label
  ///
  /// In en, this message translates to:
  /// **'Other'**
  String get raceOther;

  /// Subtitle for the Other race option
  ///
  /// In en, this message translates to:
  /// **'Custom distance'**
  String get raceCustomDistance;

  /// Section label for race date question on goal screen
  ///
  /// In en, this message translates to:
  /// **'Do you have a race date?'**
  String get raceHasDateLabel;

  /// Generic yes option
  ///
  /// In en, this message translates to:
  /// **'Yes'**
  String get yes;

  /// Generic no option
  ///
  /// In en, this message translates to:
  /// **'No'**
  String get no;

  /// Generic not sure option
  ///
  /// In en, this message translates to:
  /// **'Not sure'**
  String get notSure;

  /// Race date picker label
  ///
  /// In en, this message translates to:
  /// **'Race date'**
  String get raceDateLabel;

  /// Date picker placeholder text
  ///
  /// In en, this message translates to:
  /// **'DD / MM / YYYY'**
  String get tapToSetDate;

  /// Time picker placeholder
  ///
  /// In en, this message translates to:
  /// **'Tap to set time'**
  String get tapToSetTime;

  /// Hours wheel column label on time picker
  ///
  /// In en, this message translates to:
  /// **'h'**
  String get timePickerHours;

  /// Minutes wheel column label on time picker
  ///
  /// In en, this message translates to:
  /// **'min'**
  String get timePickerMinutes;

  /// Seconds wheel column label on time picker
  ///
  /// In en, this message translates to:
  /// **'sec'**
  String get timePickerSeconds;

  /// Confirm button on time picker
  ///
  /// In en, this message translates to:
  /// **'Confirm'**
  String get confirm;

  /// Heading on the current fitness screen
  ///
  /// In en, this message translates to:
  /// **'Current Fitness'**
  String get fitnessTitle;

  /// Subtitle on the current fitness screen
  ///
  /// In en, this message translates to:
  /// **'Help us understand where you\'re starting from.'**
  String get fitnessSubtitle;

  /// Section label on current fitness screen
  ///
  /// In en, this message translates to:
  /// **'Running experience'**
  String get runningExperienceLabel;

  /// Experience level option label
  ///
  /// In en, this message translates to:
  /// **'Brand new'**
  String get experienceBrandNew;

  /// Experience level option subtitle
  ///
  /// In en, this message translates to:
  /// **'Never really run before'**
  String get experienceBrandNewSub;

  /// Experience level option label
  ///
  /// In en, this message translates to:
  /// **'Beginner'**
  String get experienceBeginner;

  /// Experience level option subtitle
  ///
  /// In en, this message translates to:
  /// **'Some running, no consistent plan'**
  String get experienceBeginnerSub;

  /// Experience level option label
  ///
  /// In en, this message translates to:
  /// **'Intermediate'**
  String get experienceIntermediate;

  /// Experience level option subtitle
  ///
  /// In en, this message translates to:
  /// **'Run regularly, some race experience'**
  String get experienceIntermediateSub;

  /// Experience level option label
  ///
  /// In en, this message translates to:
  /// **'Experienced'**
  String get experienceExperienced;

  /// Experience level option subtitle
  ///
  /// In en, this message translates to:
  /// **'Structured training, multiple races'**
  String get experienceExperiencedSub;

  /// Section label on current fitness screen
  ///
  /// In en, this message translates to:
  /// **'Can you currently run continuously for 10 minutes?'**
  String get canRun10MinLabel;

  /// Section label for optional benchmark on fitness screen
  ///
  /// In en, this message translates to:
  /// **'Optional benchmark'**
  String get optionalBenchmark;

  /// Badge label indicating a field is optional
  ///
  /// In en, this message translates to:
  /// **'optional'**
  String get optionalBadge;

  /// Section label on current fitness screen
  ///
  /// In en, this message translates to:
  /// **'Current running days per week'**
  String get currentRunDaysLabel;

  /// Section label on current fitness screen
  ///
  /// In en, this message translates to:
  /// **'Average weekly volume'**
  String get weeklyVolumeLabel;

  /// Section label on current fitness screen
  ///
  /// In en, this message translates to:
  /// **'Longest recent run'**
  String get longestRunLabel;

  /// Longest run chip option for zero runs
  ///
  /// In en, this message translates to:
  /// **'I haven\'t done one'**
  String get longestRunNone;

  /// Longest run chip option for km users
  ///
  /// In en, this message translates to:
  /// **'Less than 5 km'**
  String get longestRunLessThan5km;

  /// Longest run chip option for mi users
  ///
  /// In en, this message translates to:
  /// **'Less than 3 mi'**
  String get longestRunLessThan3mi;

  /// Benchmark chip: 1-km run
  ///
  /// In en, this message translates to:
  /// **'1-km run time'**
  String get benchmarkKmRun;

  /// Benchmark chip: 1-km walk
  ///
  /// In en, this message translates to:
  /// **'1-km walk time'**
  String get benchmarkKmWalk;

  /// Benchmark chip: 1-mile run
  ///
  /// In en, this message translates to:
  /// **'1-mile run time'**
  String get benchmarkMiRun;

  /// Benchmark chip: 1-mile walk
  ///
  /// In en, this message translates to:
  /// **'1-mile walk time'**
  String get benchmarkMiWalk;

  /// Benchmark chip: 5K
  ///
  /// In en, this message translates to:
  /// **'5K time'**
  String get benchmark5K;

  /// Benchmark chip: 10K
  ///
  /// In en, this message translates to:
  /// **'10K time'**
  String get benchmark10K;

  /// Benchmark chip: half marathon
  ///
  /// In en, this message translates to:
  /// **'Half marathon time'**
  String get benchmarkHalfMarathon;

  /// Benchmark chip: skip option
  ///
  /// In en, this message translates to:
  /// **'Skip for now'**
  String get benchmarkSkipForNow;

  /// Label shown above benchmark time picker
  ///
  /// In en, this message translates to:
  /// **'Your {benchmark}'**
  String benchmarkSelectedLabel(String benchmark);

  /// Section label on current fitness screen
  ///
  /// In en, this message translates to:
  /// **'Can you currently complete your goal distance?'**
  String get canCompleteGoalLabel;

  /// Section label on current fitness screen
  ///
  /// In en, this message translates to:
  /// **'Have you done this race distance before?'**
  String get raceDistanceBeforeLabel;

  /// Segmented option: never done the distance
  ///
  /// In en, this message translates to:
  /// **'Never'**
  String get raceDistanceNever;

  /// Segmented option: done once
  ///
  /// In en, this message translates to:
  /// **'Once'**
  String get raceDistanceOnce;

  /// Segmented option: done 2-3 times
  ///
  /// In en, this message translates to:
  /// **'2-3'**
  String get raceDistance2to3;

  /// Segmented option: done 4 or more times
  ///
  /// In en, this message translates to:
  /// **'4+'**
  String get raceDistance4plus;

  /// Time picker bottom sheet title for benchmark
  ///
  /// In en, this message translates to:
  /// **'Your benchmark time'**
  String get yourBenchmarkTime;

  /// Heading on the schedule screen
  ///
  /// In en, this message translates to:
  /// **'Your Schedule'**
  String get scheduleTitle;

  /// Label for the schedule details step in the new-goal settings flow
  ///
  /// In en, this message translates to:
  /// **'Schedule'**
  String get settingsNewGoalScheduleSection;

  /// Subtitle on the schedule screen
  ///
  /// In en, this message translates to:
  /// **'Tell us when you can realistically train.'**
  String get scheduleSubtitle;

  /// Label for the onboarding plan start date section
  ///
  /// In en, this message translates to:
  /// **'Plan start date'**
  String get scheduleStartDateLabel;

  /// Schedule screen hint for date field
  ///
  /// In en, this message translates to:
  /// **'Pick start date'**
  String get scheduleStartDate;

  /// Onboarding plan start date option
  ///
  /// In en, this message translates to:
  /// **'Today'**
  String get scheduleStartDateToday;

  /// Onboarding plan start date option
  ///
  /// In en, this message translates to:
  /// **'Tomorrow'**
  String get scheduleStartDateTomorrow;

  /// Onboarding plan start date option
  ///
  /// In en, this message translates to:
  /// **'Next Monday'**
  String get scheduleStartDateNextMonday;

  /// Warning when raw onboarding start date falls on Fri/Sat/Sun
  ///
  /// In en, this message translates to:
  /// **'Plans can’t start on the selected date. Your plan will begin {startDate}.'**
  String scheduleStartDateLateWeekWarning(String startDate);

  /// Warning when onboarding user selects Today on Fri/Sat/Sun
  ///
  /// In en, this message translates to:
  /// **'Plans can’t start today. Your plan will begin {startDate}.'**
  String scheduleStartDateLateWeekWarningToday(String startDate);

  /// Section label on schedule screen
  ///
  /// In en, this message translates to:
  /// **'Training days per week'**
  String get trainingDaysLabel;

  /// Section label for selected weekday running days on the onboarding schedule screen
  ///
  /// In en, this message translates to:
  /// **'Choose your running days'**
  String get scheduleRunningDaysLabel;

  /// Helper text for selected running days
  ///
  /// In en, this message translates to:
  /// **'Select the days you normally run.'**
  String get scheduleRunningDaysHelper;

  /// Helper text explaining how club run days affect the weekday selector
  ///
  /// In en, this message translates to:
  /// **'Club run days are selected automatically. Edit a club run to change its days.'**
  String get scheduleRunningDaysClubHelper;

  /// Screen-reader label for a weekday locked by a protected club run
  ///
  /// In en, this message translates to:
  /// **'{day}, protected club day'**
  String scheduleProtectedClubDaySemantics(String day);

  /// Screen-reader label for a weekday managed by a flexible club run
  ///
  /// In en, this message translates to:
  /// **'{day}, club run day'**
  String scheduleClubDaySemantics(String day);

  /// Section title for recurring running-club commitments
  ///
  /// In en, this message translates to:
  /// **'Running clubs'**
  String get scheduleRunningClubsTitle;

  /// Helper text for the running clubs section
  ///
  /// In en, this message translates to:
  /// **'Add recurring club runs you want to keep visible in your schedule.'**
  String get scheduleRunningClubsSubtitle;

  /// Action to open the add club run editor
  ///
  /// In en, this message translates to:
  /// **'Add a club run'**
  String get scheduleAddRunningClub;

  /// Tooltip and editor title for changing a club run
  ///
  /// In en, this message translates to:
  /// **'Edit club run'**
  String get scheduleEditRunningClub;

  /// Optional field label for a club run name
  ///
  /// In en, this message translates to:
  /// **'Club name'**
  String get scheduleClubNameLabel;

  /// Example club name placeholder
  ///
  /// In en, this message translates to:
  /// **'e.g. Tuesday & Wednesday Run Club'**
  String get scheduleClubNameHint;

  /// Section label for recurring club run days
  ///
  /// In en, this message translates to:
  /// **'Club run days'**
  String get scheduleClubDaysLabel;

  /// Field label for the usual distance of a club run
  ///
  /// In en, this message translates to:
  /// **'Typical distance per run'**
  String get scheduleClubDistanceLabel;

  /// Distance field placeholder in the club run editor
  ///
  /// In en, this message translates to:
  /// **'Enter distance'**
  String get scheduleClubDistanceHint;

  /// Section label for club run flexibility
  ///
  /// In en, this message translates to:
  /// **'How flexible is this?'**
  String get scheduleClubFlexibilityLabel;

  /// Club run flexibility option for a non-negotiable commitment
  ///
  /// In en, this message translates to:
  /// **'Protected'**
  String get scheduleClubProtected;

  /// Club run flexibility option for an adjustable commitment
  ///
  /// In en, this message translates to:
  /// **'Flexible'**
  String get scheduleClubFlexible;

  /// Helper text for protected club run commitments in the UI-only setup flow
  ///
  /// In en, this message translates to:
  /// **'Marks this run as non-negotiable.'**
  String get scheduleClubProtectedHelper;

  /// Section label for a club run effort category
  ///
  /// In en, this message translates to:
  /// **'Usual effort'**
  String get scheduleClubEffortLabel;

  /// Club run effort option
  ///
  /// In en, this message translates to:
  /// **'Easy / social'**
  String get clubRunEffortEasySocial;

  /// Club run effort option
  ///
  /// In en, this message translates to:
  /// **'Steady'**
  String get clubRunEffortSteady;

  /// Club run effort option
  ///
  /// In en, this message translates to:
  /// **'Workout'**
  String get clubRunEffortWorkout;

  /// Club run effort option
  ///
  /// In en, this message translates to:
  /// **'Varies'**
  String get clubRunEffortVaries;

  /// Action to save a new or edited club run
  ///
  /// In en, this message translates to:
  /// **'Save club'**
  String get scheduleClubSave;

  /// Tooltip and action to remove a club run
  ///
  /// In en, this message translates to:
  /// **'Remove club'**
  String get scheduleClubRemove;

  /// Fallback display name for an unnamed club run
  ///
  /// In en, this message translates to:
  /// **'Club run'**
  String get scheduleClubDefaultName;

  /// Compact club run card metadata
  ///
  /// In en, this message translates to:
  /// **'{days} · {distance}'**
  String scheduleClubCardDetails(String days, String distance);

  /// Status label for a protected recurring club run
  ///
  /// In en, this message translates to:
  /// **'Protected commitment'**
  String get scheduleProtectedCommitment;

  /// Validation message for a club run without selected days
  ///
  /// In en, this message translates to:
  /// **'Choose at least one club run day.'**
  String get scheduleClubDayRequired;

  /// Validation message for invalid club run distance
  ///
  /// In en, this message translates to:
  /// **'Enter a distance greater than 0.'**
  String get scheduleClubDistanceInvalid;

  /// Section label on schedule screen
  ///
  /// In en, this message translates to:
  /// **'Preferred long run day'**
  String get longRunDayLabel;

  /// Helper text under long run day label
  ///
  /// In en, this message translates to:
  /// **'This is the anchor of your weekly plan'**
  String get longRunDayHelper;

  /// Monday chip label
  ///
  /// In en, this message translates to:
  /// **'Mon'**
  String get dayMon;

  /// Tuesday chip label
  ///
  /// In en, this message translates to:
  /// **'Tue'**
  String get dayTue;

  /// Wednesday chip label
  ///
  /// In en, this message translates to:
  /// **'Wed'**
  String get dayWed;

  /// Thursday chip label
  ///
  /// In en, this message translates to:
  /// **'Thu'**
  String get dayThu;

  /// Friday chip label
  ///
  /// In en, this message translates to:
  /// **'Fri'**
  String get dayFri;

  /// Saturday chip label
  ///
  /// In en, this message translates to:
  /// **'Sat'**
  String get daySat;

  /// Sunday chip label
  ///
  /// In en, this message translates to:
  /// **'Sun'**
  String get daySun;

  /// Full weekday label for Monday
  ///
  /// In en, this message translates to:
  /// **'Monday'**
  String get weekdayMonday;

  /// Full weekday label for Tuesday
  ///
  /// In en, this message translates to:
  /// **'Tuesday'**
  String get weekdayTuesday;

  /// Full weekday label for Wednesday
  ///
  /// In en, this message translates to:
  /// **'Wednesday'**
  String get weekdayWednesday;

  /// Full weekday label for Thursday
  ///
  /// In en, this message translates to:
  /// **'Thursday'**
  String get weekdayThursday;

  /// Full weekday label for Friday
  ///
  /// In en, this message translates to:
  /// **'Friday'**
  String get weekdayFriday;

  /// Full weekday label for Saturday
  ///
  /// In en, this message translates to:
  /// **'Saturday'**
  String get weekdaySaturday;

  /// Full weekday label for Sunday
  ///
  /// In en, this message translates to:
  /// **'Sunday'**
  String get weekdaySunday;

  /// 20 minute time chip
  ///
  /// In en, this message translates to:
  /// **'20 min'**
  String get time20min;

  /// 30 minute time chip
  ///
  /// In en, this message translates to:
  /// **'30 min'**
  String get time30min;

  /// 45 minute time chip
  ///
  /// In en, this message translates to:
  /// **'45 min'**
  String get time45min;

  /// 60 minute time chip
  ///
  /// In en, this message translates to:
  /// **'60 min'**
  String get time60min;

  /// 75+ minute time chip
  ///
  /// In en, this message translates to:
  /// **'75+ min'**
  String get time75plusMin;

  /// 90 minute time chip
  ///
  /// In en, this message translates to:
  /// **'90 min'**
  String get time90min;

  /// 2+ hours time chip
  ///
  /// In en, this message translates to:
  /// **'2+ hours'**
  String get time2plusHours;

  /// Helper text for multi-select sections
  ///
  /// In en, this message translates to:
  /// **'Select all that apply'**
  String get selectAllThatApply;

  /// Section label on schedule screen
  ///
  /// In en, this message translates to:
  /// **'Preferred time of day'**
  String get timeOfDayLabel;

  /// Time of day chip: early morning
  ///
  /// In en, this message translates to:
  /// **'Early morning'**
  String get timeOfDayEarlyMorning;

  /// Time of day chip: morning
  ///
  /// In en, this message translates to:
  /// **'Morning'**
  String get timeOfDayMorning;

  /// Time of day chip: afternoon
  ///
  /// In en, this message translates to:
  /// **'Afternoon'**
  String get timeOfDayAfternoon;

  /// Time of day chip: evening
  ///
  /// In en, this message translates to:
  /// **'Evening'**
  String get timeOfDayEvening;

  /// Time of day chip: no preference
  ///
  /// In en, this message translates to:
  /// **'No preference'**
  String get timeOfDayNoPreference;

  /// Section label on schedule screen
  ///
  /// In en, this message translates to:
  /// **'Preferred time of day'**
  String get preferredTimeOfDayLabel;

  /// Heading on the health & injury screen
  ///
  /// In en, this message translates to:
  /// **'Health & Injury'**
  String get healthTitle;

  /// Subtitle on the health & injury screen
  ///
  /// In en, this message translates to:
  /// **'Help us understand any limitations so your plan keeps you safe.'**
  String get healthSubtitle;

  /// Section label on health screen
  ///
  /// In en, this message translates to:
  /// **'Current pain or injury?'**
  String get currentPainLabel;

  /// Pain option: no pain
  ///
  /// In en, this message translates to:
  /// **'No'**
  String get painNo;

  /// Pain option: mild pain
  ///
  /// In en, this message translates to:
  /// **'Yes, mild'**
  String get painMild;

  /// Pain option: moderate pain
  ///
  /// In en, this message translates to:
  /// **'Yes, moderate'**
  String get painModerate;

  /// Pain option: severe pain
  ///
  /// In en, this message translates to:
  /// **'Yes, severe'**
  String get painSevere;

  /// Section label on health screen
  ///
  /// In en, this message translates to:
  /// **'Running-related injury in the last 12 months?'**
  String get recentInjuryLabel;

  /// Injury history option: no
  ///
  /// In en, this message translates to:
  /// **'No'**
  String get injuryNo;

  /// Injury history option: once
  ///
  /// In en, this message translates to:
  /// **'Once'**
  String get injuryOnce;

  /// Injury history option: multiple
  ///
  /// In en, this message translates to:
  /// **'Multiple'**
  String get injuryMultiple;

  /// Section label on health screen
  ///
  /// In en, this message translates to:
  /// **'Health conditions affecting exercise?'**
  String get healthConditionsLabel;

  /// Section label on health screen
  ///
  /// In en, this message translates to:
  /// **'Plan preference'**
  String get planPreferenceLabel;

  /// Plan preference option label
  ///
  /// In en, this message translates to:
  /// **'Steady'**
  String get planSafest;

  /// Plan preference option subtitle
  ///
  /// In en, this message translates to:
  /// **'Build slowly, protect against injury. One hard session a week.'**
  String get planSafestSub;

  /// Plan preference option label
  ///
  /// In en, this message translates to:
  /// **'Standard'**
  String get planBalanced;

  /// Plan preference option subtitle
  ///
  /// In en, this message translates to:
  /// **'Classic race training. Two hard sessions a week.'**
  String get planBalancedSub;

  /// Plan preference option label
  ///
  /// In en, this message translates to:
  /// **'All-In'**
  String get planPerformance;

  /// Plan preference option subtitle
  ///
  /// In en, this message translates to:
  /// **'Highest load you can absorb. Longer long runs, faster build-up.'**
  String get planPerformanceSub;

  /// Heading on the training preferences screen
  ///
  /// In en, this message translates to:
  /// **'Training Preferences'**
  String get trainingPrefsTitle;

  /// Subtitle on the training preferences screen
  ///
  /// In en, this message translates to:
  /// **'Choose the training load you want to absorb.'**
  String get trainingPrefsSubtitle;

  /// Heading for the generator-derived plan preview
  ///
  /// In en, this message translates to:
  /// **'Projected plan'**
  String get trainingPrefsPreviewTitle;

  /// Preview metric label for projected peak weekly distance
  ///
  /// In en, this message translates to:
  /// **'Peak week'**
  String get trainingPrefsPreviewPeakWeek;

  /// Preview metric label for projected longest run
  ///
  /// In en, this message translates to:
  /// **'Longest run'**
  String get trainingPrefsPreviewLongestRun;

  /// Preview metric label for projected weekly run frequency
  ///
  /// In en, this message translates to:
  /// **'Runs per week'**
  String get trainingPrefsPreviewSessions;

  /// Preview distance value with the user's unit
  ///
  /// In en, this message translates to:
  /// **'{distance} {unit}'**
  String trainingPrefsPreviewDistanceValue(String distance, String unit);

  /// Preview weekly run frequency value
  ///
  /// In en, this message translates to:
  /// **'{sessions} per week'**
  String trainingPrefsPreviewSessionsValue(int sessions);

  /// Heading for an All-In safety downgrade notice
  ///
  /// In en, this message translates to:
  /// **'Safety adjustment'**
  String get trainingPrefsDowngradeTitle;

  /// Localized explanation of a requested tier being downgraded
  ///
  /// In en, this message translates to:
  /// **'{requestedTier} is adjusted to {appliedTier}: {reason}'**
  String trainingPrefsDowngradeNotice(
    String requestedTier,
    String appliedTier,
    String reason,
  );

  /// Reason for All-In downgrade: underprepared readiness
  ///
  /// In en, this message translates to:
  /// **'your current base needs more build time'**
  String get trainingPrefsDowngradeReadinessUnderprepared;

  /// Reason for All-In downgrade: unsupported race
  ///
  /// In en, this message translates to:
  /// **'your race choice needs a supported distance'**
  String get trainingPrefsDowngradeReadinessUnsupported;

  /// Reason for All-In downgrade: Strava recovery guardrail
  ///
  /// In en, this message translates to:
  /// **'your recent training suggests easing back'**
  String get trainingPrefsDowngradeStravaRecovery;

  /// Reason for All-In downgrade: current pain
  ///
  /// In en, this message translates to:
  /// **'you reported current pain'**
  String get trainingPrefsDowngradeCurrentPain;

  /// Reason for All-In downgrade: multiple injuries
  ///
  /// In en, this message translates to:
  /// **'you reported multiple recent injuries'**
  String get trainingPrefsDowngradeMultipleInjuries;

  /// Reason for All-In downgrade: health condition
  ///
  /// In en, this message translates to:
  /// **'you reported a health condition affecting exercise'**
  String get trainingPrefsDowngradeHealthCondition;

  /// Fallback reason for an All-In downgrade
  ///
  /// In en, this message translates to:
  /// **'your current training signals call for a safer progression'**
  String get trainingPrefsDowngradeGeneric;

  /// Heading for a long-run share advisory
  ///
  /// In en, this message translates to:
  /// **'Long-run balance'**
  String get trainingPrefsLongRunShareTitle;

  /// Long-run share advisory with a calculated percentage
  ///
  /// In en, this message translates to:
  /// **'Your longest run is {sharePercent}% of peak week. Adding another run would make it a safer share of your week.'**
  String trainingPrefsLongRunShareNotice(int sharePercent);

  /// Section label on training preferences screen
  ///
  /// In en, this message translates to:
  /// **'Preferred guidance mode'**
  String get guidanceModeLabel;

  /// Guidance mode option label
  ///
  /// In en, this message translates to:
  /// **'Effort'**
  String get guidanceEffort;

  /// Guidance mode option subtitle
  ///
  /// In en, this message translates to:
  /// **'Train by perceived effort'**
  String get guidanceEffortSub;

  /// Guidance mode option label
  ///
  /// In en, this message translates to:
  /// **'Pace'**
  String get guidancePace;

  /// Guidance mode option subtitle
  ///
  /// In en, this message translates to:
  /// **'Train by pace targets'**
  String get guidancePaceSub;

  /// Guidance mode option label
  ///
  /// In en, this message translates to:
  /// **'Heart rate'**
  String get guidanceHeartRate;

  /// Guidance mode option subtitle
  ///
  /// In en, this message translates to:
  /// **'Train using HR zones'**
  String get guidanceHeartRateSub;

  /// Guidance mode option label
  ///
  /// In en, this message translates to:
  /// **'Decide for me'**
  String get guidanceDecideForMe;

  /// Guidance mode option subtitle
  ///
  /// In en, this message translates to:
  /// **'We\'ll pick the best approach'**
  String get guidanceDecideForMeSub;

  /// Section label on training preferences screen
  ///
  /// In en, this message translates to:
  /// **'Speed workouts included?'**
  String get speedWorkoutsLabel;

  /// Segmented option: only if needed
  ///
  /// In en, this message translates to:
  /// **'Only if needed'**
  String get onlyIfNeeded;

  /// Section label on training preferences screen
  ///
  /// In en, this message translates to:
  /// **'Strength training?'**
  String get strengthTrainingLabel;

  /// Strength training option: 1 day/week
  ///
  /// In en, this message translates to:
  /// **'1 day/week'**
  String get strength1DayWeek;

  /// Strength training option: 2 days/week
  ///
  /// In en, this message translates to:
  /// **'2 days/week'**
  String get strength2DaysWeek;

  /// Strength training option: 3 days/week
  ///
  /// In en, this message translates to:
  /// **'3 days/week'**
  String get strength3DaysWeek;

  /// Heading on the strength preferences onboarding screen
  ///
  /// In en, this message translates to:
  /// **'Strength Preferences'**
  String get strengthPreferencesTitle;

  /// Subtitle on the strength preferences onboarding screen
  ///
  /// In en, this message translates to:
  /// **'Tell us when lower-body strength usually happens so your running plan can protect key workouts.'**
  String get strengthPreferencesSubtitle;

  /// Question asking whether the user currently lifts
  ///
  /// In en, this message translates to:
  /// **'Do you do lower-body strength or leg day?'**
  String get strengthLiftsLabel;

  /// Section label for weekly strength frequency
  ///
  /// In en, this message translates to:
  /// **'How many days per week?'**
  String get strengthFrequencyLabel;

  /// Weekly strength frequency option
  ///
  /// In en, this message translates to:
  /// **'{days, plural, =1{1 day} other{{days} days}}'**
  String strengthFrequencyOption(int days);

  /// Section label for strength categories
  ///
  /// In en, this message translates to:
  /// **'What types of strength work?'**
  String get strengthCategoriesLabel;

  /// Helper copy explaining strength categories are not exercise prescriptions
  ///
  /// In en, this message translates to:
  /// **'Choose categories only. Your running plan will not prescribe exact exercises.'**
  String get strengthCategoriesHelper;

  /// Strength category option
  ///
  /// In en, this message translates to:
  /// **'Lower body'**
  String get strengthCategoryLowerBody;

  /// Strength category option
  ///
  /// In en, this message translates to:
  /// **'Upper body'**
  String get strengthCategoryUpperBody;

  /// Strength category option
  ///
  /// In en, this message translates to:
  /// **'Core / mobility'**
  String get strengthCategoryCoreMobility;

  /// Strength category option
  ///
  /// In en, this message translates to:
  /// **'Full body'**
  String get strengthCategoryFullBody;

  /// Section label for preferred lifting days
  ///
  /// In en, this message translates to:
  /// **'Leg days'**
  String get strengthPreferredDaysLabel;

  /// Helper copy for selecting preferred lifting days
  ///
  /// In en, this message translates to:
  /// **'Pick the days you usually do lower-body strength.'**
  String get strengthPreferredDaysHelper;

  /// Section label for same-day run and lift order
  ///
  /// In en, this message translates to:
  /// **'When running and lifting share a day'**
  String get strengthSameDayOrderLabel;

  /// Helper copy for same-day order preference
  ///
  /// In en, this message translates to:
  /// **'This helps us place lower-body strength around hard runs and long runs.'**
  String get strengthSameDayOrderHelper;

  /// Same-day order option
  ///
  /// In en, this message translates to:
  /// **'Run first'**
  String get strengthOrderRunFirst;

  /// Guidance copy for running before lifting
  ///
  /// In en, this message translates to:
  /// **'Best for quality run days. Put lower-body lifting after the run or later in the day.'**
  String get strengthOrderRunFirstSub;

  /// Same-day order option
  ///
  /// In en, this message translates to:
  /// **'Lift first'**
  String get strengthOrderLiftFirst;

  /// Guidance copy for lifting before running
  ///
  /// In en, this message translates to:
  /// **'Use when the lift matters more. Keep the run easy or separate it if legs feel heavy.'**
  String get strengthOrderLiftFirstSub;

  /// Same-day order option
  ///
  /// In en, this message translates to:
  /// **'Separate sessions'**
  String get strengthOrderSeparate;

  /// Guidance copy for separating sessions on the same day
  ///
  /// In en, this message translates to:
  /// **'Prefer morning/evening separation when a run and lift share a day.'**
  String get strengthOrderSeparateSub;

  /// Same-day order option
  ///
  /// In en, this message translates to:
  /// **'It depends'**
  String get strengthOrderDepends;

  /// Guidance copy when the user has no fixed same-day order
  ///
  /// In en, this message translates to:
  /// **'We\'ll place strength around harder runs and long runs.'**
  String get strengthOrderDependsSub;

  /// Title for race target confirmation onboarding screen
  ///
  /// In en, this message translates to:
  /// **'Confirm your race target'**
  String get raceTargetTitle;

  /// Subtitle when a suggested target exists
  ///
  /// In en, this message translates to:
  /// **'Use this target or adjust it before your plan is created.'**
  String get raceTargetSuggestedSubtitle;

  /// Subtitle when no suggested race target exists
  ///
  /// In en, this message translates to:
  /// **'Add a target time so the plan can set the right workout paces.'**
  String get raceTargetCustomSubtitle;

  /// Label for editable primary race target time
  ///
  /// In en, this message translates to:
  /// **'Primary target'**
  String get raceTargetPrimaryLabel;

  /// Label for suggested primary target
  ///
  /// In en, this message translates to:
  /// **'Suggested target'**
  String get raceTargetSuggestedPrimaryLabel;

  /// Label for suggested stretch target
  ///
  /// In en, this message translates to:
  /// **'Stretch target'**
  String get raceTargetSuggestedStretchLabel;

  /// Section label on training preferences screen
  ///
  /// In en, this message translates to:
  /// **'Where do you run most?'**
  String get runSurfaceLabel;

  /// Surface option: road
  ///
  /// In en, this message translates to:
  /// **'Road'**
  String get surfaceRoad;

  /// Surface option: treadmill
  ///
  /// In en, this message translates to:
  /// **'Treadmill'**
  String get surfaceTreadmill;

  /// Surface option: track
  ///
  /// In en, this message translates to:
  /// **'Track'**
  String get surfaceTrack;

  /// Surface option: trail
  ///
  /// In en, this message translates to:
  /// **'Trail'**
  String get surfaceTrail;

  /// Surface option: mixed
  ///
  /// In en, this message translates to:
  /// **'Mixed'**
  String get surfaceMixed;

  /// Section label on training preferences screen
  ///
  /// In en, this message translates to:
  /// **'Terrain'**
  String get terrainLabel;

  /// Terrain option: flat
  ///
  /// In en, this message translates to:
  /// **'Flat'**
  String get terrainFlat;

  /// Terrain option: some hills
  ///
  /// In en, this message translates to:
  /// **'Some hills'**
  String get terrainSomeHills;

  /// Terrain option: hilly
  ///
  /// In en, this message translates to:
  /// **'Hilly'**
  String get terrainHilly;

  /// Terrain option: mixed
  ///
  /// In en, this message translates to:
  /// **'Mixed'**
  String get terrainMixed;

  /// Heading on the watch & device screen
  ///
  /// In en, this message translates to:
  /// **'Watch & Device'**
  String get watchTitle;

  /// Subtitle on the watch & device screen
  ///
  /// In en, this message translates to:
  /// **'Let us know what data sources are available.'**
  String get watchSubtitle;

  /// Section label on watch screen
  ///
  /// In en, this message translates to:
  /// **'Do you use a watch or running device?'**
  String get usesWatchLabel;

  /// Section label on watch screen
  ///
  /// In en, this message translates to:
  /// **'Which device?'**
  String get deviceLabel;

  /// Device chip: Garmin
  ///
  /// In en, this message translates to:
  /// **'Garmin'**
  String get deviceGarmin;

  /// Device chip: Apple Watch
  ///
  /// In en, this message translates to:
  /// **'Apple Watch'**
  String get deviceAppleWatch;

  /// Device chip: COROS
  ///
  /// In en, this message translates to:
  /// **'COROS'**
  String get deviceCOROS;

  /// Device chip: Polar
  ///
  /// In en, this message translates to:
  /// **'Polar'**
  String get devicePolar;

  /// Device chip: Suunto
  ///
  /// In en, this message translates to:
  /// **'Suunto'**
  String get deviceSuunto;

  /// Device chip: Fitbit
  ///
  /// In en, this message translates to:
  /// **'Fitbit'**
  String get deviceFitbit;

  /// Device chip: other
  ///
  /// In en, this message translates to:
  /// **'Other'**
  String get deviceOther;

  /// Section label on watch screen
  ///
  /// In en, this message translates to:
  /// **'How should the app use your device data?'**
  String get deviceDataUsageLabel;

  /// Data usage option
  ///
  /// In en, this message translates to:
  /// **'Import runs automatically'**
  String get dataUsageImportAuto;

  /// Data usage option
  ///
  /// In en, this message translates to:
  /// **'Use heart rate only'**
  String get dataUsageHROnly;

  /// Data usage option
  ///
  /// In en, this message translates to:
  /// **'Use pace and distance only'**
  String get dataUsagePaceDistance;

  /// Data usage option
  ///
  /// In en, this message translates to:
  /// **'Use all available data'**
  String get dataUsageAll;

  /// Data usage option
  ///
  /// In en, this message translates to:
  /// **'I\'m not sure'**
  String get dataUsageNotSure;

  /// Section label on watch screen
  ///
  /// In en, this message translates to:
  /// **'Use watch-based metrics?'**
  String get useWatchMetricsLabel;

  /// Segmented option: HR only
  ///
  /// In en, this message translates to:
  /// **'HR only'**
  String get hrOnly;

  /// Section label on watch screen
  ///
  /// In en, this message translates to:
  /// **'Which metrics?'**
  String get metricsLabel;

  /// Metric chip: heart rate
  ///
  /// In en, this message translates to:
  /// **'Heart rate'**
  String get metricHeartRate;

  /// Metric chip: heart rate zones
  ///
  /// In en, this message translates to:
  /// **'Heart rate zones'**
  String get metricHRZones;

  /// Metric chip: pace
  ///
  /// In en, this message translates to:
  /// **'Pace'**
  String get metricPace;

  /// Metric chip: distance
  ///
  /// In en, this message translates to:
  /// **'Distance'**
  String get metricDistance;

  /// Metric chip: cadence
  ///
  /// In en, this message translates to:
  /// **'Cadence'**
  String get metricCadence;

  /// Metric chip: elevation
  ///
  /// In en, this message translates to:
  /// **'Elevation'**
  String get metricElevation;

  /// Metric chip: training load
  ///
  /// In en, this message translates to:
  /// **'Training load'**
  String get metricTrainingLoad;

  /// Metric chip: recovery time
  ///
  /// In en, this message translates to:
  /// **'Recovery time'**
  String get metricRecoveryTime;

  /// Metric chip: none
  ///
  /// In en, this message translates to:
  /// **'None'**
  String get metricNone;

  /// Section label on watch screen
  ///
  /// In en, this message translates to:
  /// **'Heart-rate-based training zones?'**
  String get hrZonesLabel;

  /// Segmented option: if supported
  ///
  /// In en, this message translates to:
  /// **'If supported'**
  String get ifSupported;

  /// Section label on watch screen
  ///
  /// In en, this message translates to:
  /// **'Pace recommendations from watch?'**
  String get paceFromWatchLabel;

  /// Section label on watch screen
  ///
  /// In en, this message translates to:
  /// **'Auto-adjust plan from watch data?'**
  String get autoAdjustLabel;

  /// Auto-adjust option: auto
  ///
  /// In en, this message translates to:
  /// **'Auto'**
  String get autoAdjustAuto;

  /// Auto-adjust option: ask first
  ///
  /// In en, this message translates to:
  /// **'Ask first'**
  String get autoAdjustAskFirst;

  /// Info card text for users without a watch
  ///
  /// In en, this message translates to:
  /// **'No worries! The app works great without a watch. We\'ll guide your training differently.'**
  String get noWatchInfo;

  /// Section label on watch screen for no-watch users
  ///
  /// In en, this message translates to:
  /// **'How should we guide your training?'**
  String get noWatchGuidanceLabel;

  /// No-watch guidance option label
  ///
  /// In en, this message translates to:
  /// **'Effort only'**
  String get noWatchEffortOnly;

  /// No-watch guidance option subtitle
  ///
  /// In en, this message translates to:
  /// **'Train by how it feels'**
  String get noWatchEffortOnlySub;

  /// No-watch guidance option label
  ///
  /// In en, this message translates to:
  /// **'Time-based runs'**
  String get noWatchTimeBased;

  /// No-watch guidance option subtitle
  ///
  /// In en, this message translates to:
  /// **'Run for set durations'**
  String get noWatchTimeBasedSub;

  /// No-watch guidance option label
  ///
  /// In en, this message translates to:
  /// **'Simple beginner guidance'**
  String get noWatchBeginner;

  /// No-watch guidance option subtitle
  ///
  /// In en, this message translates to:
  /// **'Step-by-step instructions'**
  String get noWatchBeginnerSub;

  /// No-watch guidance option label
  ///
  /// In en, this message translates to:
  /// **'Decide for me'**
  String get noWatchDecideForMe;

  /// No-watch guidance option subtitle
  ///
  /// In en, this message translates to:
  /// **'We\'ll pick what works best'**
  String get noWatchDecideForMeSub;

  /// Heading on the recovery & lifestyle screen
  ///
  /// In en, this message translates to:
  /// **'Recovery & Lifestyle'**
  String get recoveryTitle;

  /// Subtitle on the recovery & lifestyle screen
  ///
  /// In en, this message translates to:
  /// **'Quick questions to understand your recovery capacity.'**
  String get recoverySubtitle;

  /// Section label on recovery screen
  ///
  /// In en, this message translates to:
  /// **'Average weekday sleep'**
  String get sleepLabel;

  /// Sleep option: less than 5 hours
  ///
  /// In en, this message translates to:
  /// **'< 5h'**
  String get sleepLessThan5h;

  /// Sleep option: 5 to 6 hours
  ///
  /// In en, this message translates to:
  /// **'5–6h'**
  String get sleep5to6h;

  /// Sleep option: 6 to 7 hours
  ///
  /// In en, this message translates to:
  /// **'6–7h'**
  String get sleep6to7h;

  /// Sleep option: 7 to 8 hours
  ///
  /// In en, this message translates to:
  /// **'7–8h'**
  String get sleep7to8h;

  /// Sleep option: more than 8 hours
  ///
  /// In en, this message translates to:
  /// **'+8h'**
  String get sleep8plusH;

  /// Section label on recovery screen
  ///
  /// In en, this message translates to:
  /// **'Work / activity level'**
  String get workLevelLabel;

  /// Work level option label
  ///
  /// In en, this message translates to:
  /// **'Mostly desk'**
  String get workMostlyDesk;

  /// Work level option subtitle
  ///
  /// In en, this message translates to:
  /// **'Sitting most of the day'**
  String get workMostlyDeskSub;

  /// Work level option label
  ///
  /// In en, this message translates to:
  /// **'Mixed'**
  String get workMixed;

  /// Work level option subtitle
  ///
  /// In en, this message translates to:
  /// **'Some sitting, some moving'**
  String get workMixedSub;

  /// Work level option label
  ///
  /// In en, this message translates to:
  /// **'Physical job'**
  String get workPhysical;

  /// Work level option subtitle
  ///
  /// In en, this message translates to:
  /// **'On your feet most of the day'**
  String get workPhysicalSub;

  /// Section label on recovery screen
  ///
  /// In en, this message translates to:
  /// **'Average stress level'**
  String get stressLabel;

  /// Stress option: low
  ///
  /// In en, this message translates to:
  /// **'Low'**
  String get stressLow;

  /// Stress option: moderate
  ///
  /// In en, this message translates to:
  /// **'Moderate'**
  String get stressModerate;

  /// Stress option: high
  ///
  /// In en, this message translates to:
  /// **'High'**
  String get stressHigh;

  /// Section label on recovery screen
  ///
  /// In en, this message translates to:
  /// **'How do you feel day-to-day?'**
  String get dayFeelingLabel;

  /// Day feeling option
  ///
  /// In en, this message translates to:
  /// **'Usually fresh'**
  String get feelingFresh;

  /// Day feeling option
  ///
  /// In en, this message translates to:
  /// **'Sometimes tired'**
  String get feelingSometimesTired;

  /// Day feeling option
  ///
  /// In en, this message translates to:
  /// **'Often tired'**
  String get feelingOftenTired;

  /// Day feeling option
  ///
  /// In en, this message translates to:
  /// **'Always tired'**
  String get feelingAlwaysTired;

  /// Heading on the motivation screen
  ///
  /// In en, this message translates to:
  /// **'Motivation & Adherence'**
  String get motivationTitle;

  /// Subtitle on the motivation screen
  ///
  /// In en, this message translates to:
  /// **'Help us understand what drives you and what might get in the way.'**
  String get motivationSubtitle;

  /// Section label on motivation screen
  ///
  /// In en, this message translates to:
  /// **'Why are you doing this?'**
  String get whyDoingThisLabel;

  /// Motivation chip
  ///
  /// In en, this message translates to:
  /// **'Personal challenge'**
  String get motivationPersonalChallenge;

  /// Motivation chip
  ///
  /// In en, this message translates to:
  /// **'Health'**
  String get motivationHealth;

  /// Motivation chip
  ///
  /// In en, this message translates to:
  /// **'Weight loss'**
  String get motivationWeightLoss;

  /// Motivation chip
  ///
  /// In en, this message translates to:
  /// **'Improve performance'**
  String get motivationImprovePerformance;

  /// Motivation chip
  ///
  /// In en, this message translates to:
  /// **'Race with friends/family'**
  String get motivationRaceFriends;

  /// Motivation chip
  ///
  /// In en, this message translates to:
  /// **'Build discipline'**
  String get motivationDiscipline;

  /// Motivation chip: other
  ///
  /// In en, this message translates to:
  /// **'Other'**
  String get motivationOther;

  /// Section label on motivation screen
  ///
  /// In en, this message translates to:
  /// **'What gets in the way of consistency?'**
  String get barriersLabel;

  /// Barrier chip: time
  ///
  /// In en, this message translates to:
  /// **'Time'**
  String get barrierTime;

  /// Barrier chip: motivation
  ///
  /// In en, this message translates to:
  /// **'Motivation'**
  String get barrierMotivation;

  /// Barrier chip: fatigue
  ///
  /// In en, this message translates to:
  /// **'Fatigue'**
  String get barrierFatigue;

  /// Barrier chip: stress
  ///
  /// In en, this message translates to:
  /// **'Stress'**
  String get barrierStress;

  /// Barrier chip: pain or soreness
  ///
  /// In en, this message translates to:
  /// **'Pain or soreness'**
  String get barrierPain;

  /// Barrier chip: boredom
  ///
  /// In en, this message translates to:
  /// **'Boredom'**
  String get barrierBoredom;

  /// Barrier chip: don't know how
  ///
  /// In en, this message translates to:
  /// **'I don\'t know how to train'**
  String get barrierDontKnowHow;

  /// Barrier chip: other
  ///
  /// In en, this message translates to:
  /// **'Other'**
  String get barrierOther;

  /// Section label for confidence slider on motivation screen
  ///
  /// In en, this message translates to:
  /// **'Confidence you\'ll stick with the plan'**
  String get confidenceLabel;

  /// Section label on motivation screen
  ///
  /// In en, this message translates to:
  /// **'Preferred coaching tone'**
  String get coachingToneLabel;

  /// Coaching tone option label
  ///
  /// In en, this message translates to:
  /// **'Simple and direct'**
  String get toneSimple;

  /// Coaching tone option subtitle
  ///
  /// In en, this message translates to:
  /// **'Straight to the point'**
  String get toneSimpleSub;

  /// Coaching tone option label
  ///
  /// In en, this message translates to:
  /// **'Encouraging'**
  String get toneEncouraging;

  /// Coaching tone option subtitle
  ///
  /// In en, this message translates to:
  /// **'Supportive and positive'**
  String get toneEncouragingSub;

  /// Coaching tone option label
  ///
  /// In en, this message translates to:
  /// **'Detailed and data-driven'**
  String get toneDetailed;

  /// Coaching tone option subtitle
  ///
  /// In en, this message translates to:
  /// **'Numbers and explanations'**
  String get toneDetailedSub;

  /// Coaching tone option label
  ///
  /// In en, this message translates to:
  /// **'Strict and performance-focused'**
  String get toneStrict;

  /// Coaching tone option subtitle
  ///
  /// In en, this message translates to:
  /// **'Push me hard'**
  String get toneStrictSub;

  /// Heading on the summary screen
  ///
  /// In en, this message translates to:
  /// **'Your Plan Summary'**
  String get summaryTitle;

  /// Subtitle on the summary screen
  ///
  /// In en, this message translates to:
  /// **'Review your selections before we build your plan.'**
  String get summarySubtitle;

  /// Summary card category label
  ///
  /// In en, this message translates to:
  /// **'Goal Race'**
  String get summaryGoalRace;

  /// Summary card category label
  ///
  /// In en, this message translates to:
  /// **'Current Level'**
  String get summaryCurrentLevel;

  /// Tag shown in summary when fitness was derived from Strava
  ///
  /// In en, this message translates to:
  /// **'From Strava'**
  String get onboardingFitnessSourceStravaTag;

  /// Summary card category label
  ///
  /// In en, this message translates to:
  /// **'Schedule'**
  String get summarySchedule;

  /// Summary card category label
  ///
  /// In en, this message translates to:
  /// **'Health'**
  String get summaryHealth;

  /// Summary card category label
  ///
  /// In en, this message translates to:
  /// **'Training'**
  String get summaryTraining;

  /// Summary card category label
  ///
  /// In en, this message translates to:
  /// **'Device'**
  String get summaryDevice;

  /// Summary card category label
  ///
  /// In en, this message translates to:
  /// **'Recovery'**
  String get summaryRecovery;

  /// Summary card category label
  ///
  /// In en, this message translates to:
  /// **'Motivation'**
  String get summaryMotivation;

  /// Ready message at the bottom of the summary screen
  ///
  /// In en, this message translates to:
  /// **'Everything looks good. Ready to build your plan!'**
  String get summaryEverythingReady;

  /// Primary CTA button on the summary screen
  ///
  /// In en, this message translates to:
  /// **'Build My Plan'**
  String get buildMyPlan;

  /// Secondary button on the summary screen
  ///
  /// In en, this message translates to:
  /// **'Edit Answers'**
  String get editAnswers;

  /// Fitness detail for brand-new runners
  ///
  /// In en, this message translates to:
  /// **'Can run 10 min: {yesNo}'**
  String summaryCanRun10Min(String yesNo);

  /// Fitness detail for non-beginners
  ///
  /// In en, this message translates to:
  /// **'{days} days/wk · {volume} weekly'**
  String summaryFitnessDetail(String days, String volume);

  /// Schedule value in summary
  ///
  /// In en, this message translates to:
  /// **'{days} days per week'**
  String summaryDaysPerWeek(String days);

  /// Fallback schedule summary value when a legacy profile has a count but no weekday selection
  ///
  /// In en, this message translates to:
  /// **'{days} running days'**
  String summaryRunningDaysCount(String days);

  /// Schedule detail in summary
  ///
  /// In en, this message translates to:
  /// **'Long run {longRun}'**
  String summaryScheduleDetail(String longRun);

  /// Club run count shown in the onboarding schedule summary
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 club run} other{{count} club runs}}'**
  String summaryClubRunsCount(int count);

  /// Schedule detail with the number of club runs
  ///
  /// In en, this message translates to:
  /// **'{schedule} · {clubs}'**
  String summaryScheduleDetailWithClubs(String schedule, String clubs);

  /// Health value when no pain
  ///
  /// In en, this message translates to:
  /// **'No current pain'**
  String get summaryNoPain;

  /// Health value when there is pain
  ///
  /// In en, this message translates to:
  /// **'Pain: {level}'**
  String summaryWithPain(String level);

  /// Health detail showing injury history and health conditions
  ///
  /// In en, this message translates to:
  /// **'Injury history: {injury} · Conditions: {conditions}'**
  String summaryHealthDetail(String injury, String conditions);

  /// Health detail showing plan preference
  ///
  /// In en, this message translates to:
  /// **'{preference} plan preference'**
  String summaryPlanPref(String preference);

  /// Training value showing guidance mode
  ///
  /// In en, this message translates to:
  /// **'{mode}-based guidance'**
  String summaryGuidanceBased(String mode);

  /// Device value when watch is connected
  ///
  /// In en, this message translates to:
  /// **'{device} connected'**
  String summaryDeviceConnected(String device);

  /// Device value when no watch
  ///
  /// In en, this message translates to:
  /// **'No watch'**
  String get summaryNoWatch;

  /// Device detail when watch is connected
  ///
  /// In en, this message translates to:
  /// **'{usage} · HR zones: {hrZones} · Auto-adjust: {auto}'**
  String summaryDeviceDetail(String usage, String hrZones, String auto);

  /// Recovery value showing sleep hours
  ///
  /// In en, this message translates to:
  /// **'{hours} sleep'**
  String summarySleepHours(String hours);

  /// Recovery detail in summary
  ///
  /// In en, this message translates to:
  /// **'{work} · {stress} stress · {feeling}'**
  String summaryRecoveryDetail(String work, String stress, String feeling);

  /// Motivation detail in summary
  ///
  /// In en, this message translates to:
  /// **'{tone} tone · Confidence {score}/10'**
  String summaryMotivationDetail(String tone, String score);

  /// Heading on the plan generation screen
  ///
  /// In en, this message translates to:
  /// **'Building Your Plan'**
  String get planGenerationTitle;

  /// Loading message 1 on plan generation screen
  ///
  /// In en, this message translates to:
  /// **'Analyzing your fitness profile...'**
  String get planGenerationMsg1;

  /// Loading message 2 on plan generation screen
  ///
  /// In en, this message translates to:
  /// **'Mapping out your training schedule...'**
  String get planGenerationMsg2;

  /// Loading message 3 on plan generation screen
  ///
  /// In en, this message translates to:
  /// **'Building your weekly structure...'**
  String get planGenerationMsg3;

  /// Loading message 4 on plan generation screen
  ///
  /// In en, this message translates to:
  /// **'Personalizing session targets...'**
  String get planGenerationMsg4;

  /// Loading message 5 on plan generation screen
  ///
  /// In en, this message translates to:
  /// **'Crafting your race-day strategy...'**
  String get planGenerationMsg5;

  /// Patience message 1 on plan generation screen
  ///
  /// In en, this message translates to:
  /// **'Training plans take up to a minute to personalize…'**
  String get planGenerationMsg6;

  /// Patience message 2 on plan generation screen
  ///
  /// In en, this message translates to:
  /// **'Adjusting your plan to your goal race and fitness level…'**
  String get planGenerationMsg7;

  /// Patience message 3 on plan generation screen
  ///
  /// In en, this message translates to:
  /// **'Almost there — great things take a moment…'**
  String get planGenerationMsg8;

  /// Patience message 4 on plan generation screen
  ///
  /// In en, this message translates to:
  /// **'Putting the finishing touches on your plan…'**
  String get planGenerationMsg9;

  /// Heading shown when plan generation fails
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t generate your plan'**
  String get planGenerationErrorTitle;

  /// Subtitle shown when plan generation fails
  ///
  /// In en, this message translates to:
  /// **'Something went wrong. Your answers are saved.'**
  String get planGenerationErrorSubtitle;

  /// Retry button label on plan generation error state
  ///
  /// In en, this message translates to:
  /// **'Try Again'**
  String get planGenerationRetry;

  /// Fallback button label on plan generation error state
  ///
  /// In en, this message translates to:
  /// **'Use Starter Plan for now'**
  String get planGenerationUseStarter;

  /// Banner shown on plan-ready screen when a starter plan is used instead of a generated one
  ///
  /// In en, this message translates to:
  /// **'This is a general starter plan, not personalized to your profile.'**
  String get planReadyStarterBanner;

  /// Action label to trigger personalized plan generation from the starter plan banner
  ///
  /// In en, this message translates to:
  /// **'Generate my personalized plan'**
  String get planReadyPersonalizeAction;

  /// Month name
  ///
  /// In en, this message translates to:
  /// **'January'**
  String get monthJanuary;

  /// Month name
  ///
  /// In en, this message translates to:
  /// **'February'**
  String get monthFebruary;

  /// Month name
  ///
  /// In en, this message translates to:
  /// **'March'**
  String get monthMarch;

  /// Month name
  ///
  /// In en, this message translates to:
  /// **'April'**
  String get monthApril;

  /// Month name
  ///
  /// In en, this message translates to:
  /// **'May'**
  String get monthMay;

  /// Month name
  ///
  /// In en, this message translates to:
  /// **'June'**
  String get monthJune;

  /// Month name
  ///
  /// In en, this message translates to:
  /// **'July'**
  String get monthJuly;

  /// Month name
  ///
  /// In en, this message translates to:
  /// **'August'**
  String get monthAugust;

  /// Month name
  ///
  /// In en, this message translates to:
  /// **'September'**
  String get monthSeptember;

  /// Month name
  ///
  /// In en, this message translates to:
  /// **'October'**
  String get monthOctober;

  /// Month name
  ///
  /// In en, this message translates to:
  /// **'November'**
  String get monthNovember;

  /// Month name
  ///
  /// In en, this message translates to:
  /// **'December'**
  String get monthDecember;

  /// Generic error message
  ///
  /// In en, this message translates to:
  /// **'Something went wrong. Please try again.'**
  String get errorGeneric;

  /// Plan name format e.g. '12-Week Half Marathon'
  ///
  /// In en, this message translates to:
  /// **'{weeks}-Week {race}'**
  String planReadyWeekPlanName(String weeks, String race);

  /// Heading on the plan-ready screen
  ///
  /// In en, this message translates to:
  /// **'Your plan is ready'**
  String get planReadyTitle;

  /// Label for the goal row on the plan-ready screen
  ///
  /// In en, this message translates to:
  /// **'Goal'**
  String get planReadyGoalLabel;

  /// Label for the schedule row on the plan-ready screen
  ///
  /// In en, this message translates to:
  /// **'Schedule'**
  String get planReadyScheduleLabel;

  /// Label for the long runs row on the plan-ready screen
  ///
  /// In en, this message translates to:
  /// **'Long Runs'**
  String get planReadyLongRunsLabel;

  /// Label for the guidance mode row on the plan-ready screen
  ///
  /// In en, this message translates to:
  /// **'Guidance Mode'**
  String get planReadyGuidanceModeLabel;

  /// Goal description shown on the plan-ready screen
  ///
  /// In en, this message translates to:
  /// **'Complete a {race}'**
  String planReadyGoalDescription(String race);

  /// Schedule summary shown on the plan-ready screen
  ///
  /// In en, this message translates to:
  /// **'{weeks} weeks • {runsPerWeek} runs/week'**
  String planReadyScheduleValue(String weeks, String runsPerWeek);

  /// Motivational paragraph on the plan-ready screen
  ///
  /// In en, this message translates to:
  /// **'Tailored exactly to your fitness and schedule. We\'ll safely build your endurance so you reach the finish line feeling strong.'**
  String get planReadyDescription;

  /// Primary CTA button on the plan-ready screen
  ///
  /// In en, this message translates to:
  /// **'Start Plan'**
  String get planReadyStartPlan;

  /// Secondary CTA button on the plan-ready screen
  ///
  /// In en, this message translates to:
  /// **'View Full Week'**
  String get planReadyViewFullWeek;

  /// Title for compact professional plan metadata shown on plan-ready/full-plan surfaces
  ///
  /// In en, this message translates to:
  /// **'Professional rationale'**
  String get planMetadataTitle;

  /// Label for coaching readiness metadata
  ///
  /// In en, this message translates to:
  /// **'Readiness'**
  String get planMetadataReadinessLabel;

  /// Label for coaching confidence and source metadata
  ///
  /// In en, this message translates to:
  /// **'Confidence'**
  String get planMetadataConfidenceLabel;

  /// Label for current volume anchor metadata
  ///
  /// In en, this message translates to:
  /// **'Current volume'**
  String get planMetadataCurrentVolumeLabel;

  /// Label for evidence and ambitious race target metadata
  ///
  /// In en, this message translates to:
  /// **'Targets'**
  String get planMetadataTargetsLabel;

  /// Label for plan phase strategy metadata
  ///
  /// In en, this message translates to:
  /// **'Phase strategy'**
  String get planMetadataPhaseStrategyLabel;

  /// Label for generated professional plan rationale
  ///
  /// In en, this message translates to:
  /// **'Rationale'**
  String get planMetadataRationaleLabel;

  /// Label for persisted training-intent policy metadata
  ///
  /// In en, this message translates to:
  /// **'Training intent'**
  String get planMetadataTrainingIntentLabel;

  /// Persisted explanation of a requested tier being downgraded
  ///
  /// In en, this message translates to:
  /// **'{requestedTier} adjusted to {appliedTier}: {reason}'**
  String planMetadataTrainingIntentDowngrade(
    String requestedTier,
    String appliedTier,
    String reason,
  );

  /// Metadata downgrade reason: underprepared readiness
  ///
  /// In en, this message translates to:
  /// **'your current base needs more build time'**
  String get planMetadataDowngradeReadinessUnderprepared;

  /// Metadata downgrade reason: unsupported race
  ///
  /// In en, this message translates to:
  /// **'your race choice needs a supported distance'**
  String get planMetadataDowngradeReadinessUnsupported;

  /// Metadata downgrade reason: Strava recovery guardrail
  ///
  /// In en, this message translates to:
  /// **'your recent training suggests easing back'**
  String get planMetadataDowngradeStravaRecovery;

  /// Metadata downgrade reason: current pain
  ///
  /// In en, this message translates to:
  /// **'you reported current pain'**
  String get planMetadataDowngradeCurrentPain;

  /// Metadata downgrade reason: multiple injuries
  ///
  /// In en, this message translates to:
  /// **'you reported multiple recent injuries'**
  String get planMetadataDowngradeMultipleInjuries;

  /// Metadata downgrade reason: health condition
  ///
  /// In en, this message translates to:
  /// **'you reported a health condition affecting exercise'**
  String get planMetadataDowngradeHealthCondition;

  /// Fallback metadata downgrade reason
  ///
  /// In en, this message translates to:
  /// **'your current training signals call for a safer progression'**
  String get planMetadataDowngradeGeneric;

  /// Label for a persisted long-run share advisory
  ///
  /// In en, this message translates to:
  /// **'Long-run balance'**
  String get planMetadataLongRunAdvisoryLabel;

  /// Persisted long-run share advisory with a calculated percentage
  ///
  /// In en, this message translates to:
  /// **'The longest run is {sharePercent}% of peak week. Adding another run would make it a safer share of your week.'**
  String planMetadataLongRunAdvisory(int sharePercent);

  /// Readiness level label: race ready
  ///
  /// In en, this message translates to:
  /// **'Race ready'**
  String get planMetadataReadinessRaceReady;

  /// Readiness level label: prepared
  ///
  /// In en, this message translates to:
  /// **'Prepared'**
  String get planMetadataReadinessPrepared;

  /// Readiness level label: developing
  ///
  /// In en, this message translates to:
  /// **'Developing'**
  String get planMetadataReadinessDeveloping;

  /// Readiness level label: underprepared
  ///
  /// In en, this message translates to:
  /// **'Underprepared'**
  String get planMetadataReadinessUnderprepared;

  /// Readiness level label: unsupported
  ///
  /// In en, this message translates to:
  /// **'Unsupported'**
  String get planMetadataReadinessUnsupported;

  /// Plan metadata confidence label: high
  ///
  /// In en, this message translates to:
  /// **'High confidence'**
  String get planMetadataConfidenceHigh;

  /// Plan metadata confidence label: medium
  ///
  /// In en, this message translates to:
  /// **'Medium confidence'**
  String get planMetadataConfidenceMedium;

  /// Plan metadata confidence label: limited
  ///
  /// In en, this message translates to:
  /// **'Limited confidence'**
  String get planMetadataConfidenceLimited;

  /// Plan metadata source label: Strava
  ///
  /// In en, this message translates to:
  /// **'Strava source'**
  String get planMetadataSourceStrava;

  /// Plan metadata source label: manual
  ///
  /// In en, this message translates to:
  /// **'Manual source'**
  String get planMetadataSourceManual;

  /// Plan metadata source label: mixed
  ///
  /// In en, this message translates to:
  /// **'Mixed source'**
  String get planMetadataSourceMixed;

  /// Plan metadata source label: unknown
  ///
  /// In en, this message translates to:
  /// **'Unknown source'**
  String get planMetadataSourceUnknown;

  /// Plan metadata current weekly volume value
  ///
  /// In en, this message translates to:
  /// **'{value} km/week'**
  String planMetadataVolumeValue(String value);

  /// Plan metadata current runs-per-week value
  ///
  /// In en, this message translates to:
  /// **'{value} runs/week'**
  String planMetadataRunsValue(String value);

  /// Evidence-backed target value in plan metadata
  ///
  /// In en, this message translates to:
  /// **'Evidence {target}'**
  String planMetadataEvidenceTargetValue(String target);

  /// Ambitious target value in plan metadata
  ///
  /// In en, this message translates to:
  /// **'Ambitious {target}'**
  String planMetadataAmbitiousTargetValue(String target);

  /// Target value when the ambitious target is unsupported
  ///
  /// In en, this message translates to:
  /// **'not supported'**
  String get planMetadataUnsupportedTarget;

  /// Pace target value in plan metadata
  ///
  /// In en, this message translates to:
  /// **'{pace}/km'**
  String planMetadataPaceValue(String pace);

  /// Compact phase strategy segment
  ///
  /// In en, this message translates to:
  /// **'{phase} {weeks}w'**
  String planMetadataPhaseWeeks(String phase, int weeks);

  /// Plan phase label: base
  ///
  /// In en, this message translates to:
  /// **'Base'**
  String get planMetadataPhaseBase;

  /// Plan phase label: build
  ///
  /// In en, this message translates to:
  /// **'Build'**
  String get planMetadataPhaseBuild;

  /// Plan phase label: specific
  ///
  /// In en, this message translates to:
  /// **'Specific'**
  String get planMetadataPhaseSpecific;

  /// Plan phase label: peak
  ///
  /// In en, this message translates to:
  /// **'Peak'**
  String get planMetadataPhasePeak;

  /// Plan phase label: taper race
  ///
  /// In en, this message translates to:
  /// **'Taper'**
  String get planMetadataPhaseTaperRace;

  /// Plan phase label: safe build
  ///
  /// In en, this message translates to:
  /// **'Safe build'**
  String get planMetadataPhaseSafeBuild;

  /// Plan phase label: unsupported fallback
  ///
  /// In en, this message translates to:
  /// **'Fallback'**
  String get planMetadataPhaseUnsupportedFallback;

  /// Label for the canonical final-week taper focus
  ///
  /// In en, this message translates to:
  /// **'Taper focus'**
  String get planMetadataTaperFocusLabel;

  /// Taper focus for plans one week long
  ///
  /// In en, this message translates to:
  /// **'Freshen up; no fitness-building workouts remain.'**
  String get planMetadataTaperFocusShortPlan;

  /// Taper focus for a 5K plan
  ///
  /// In en, this message translates to:
  /// **'Keep strides sharp and reduce total volume.'**
  String get planMetadataTaperFocusFiveK;

  /// Taper focus for a 10K plan
  ///
  /// In en, this message translates to:
  /// **'Keep one light 10K-rhythm touch and arrive fresh.'**
  String get planMetadataTaperFocusTenK;

  /// Taper focus for a half-marathon plan
  ///
  /// In en, this message translates to:
  /// **'Reduce long-run load and preserve threshold feel.'**
  String get planMetadataTaperFocusHalfMarathon;

  /// Taper focus for a marathon plan
  ///
  /// In en, this message translates to:
  /// **'Protect freshness, fueling, sleep, and easy movement.'**
  String get planMetadataTaperFocusMarathon;

  /// Taper focus for unsupported race distances
  ///
  /// In en, this message translates to:
  /// **'Reduce volume and keep all running comfortable.'**
  String get planMetadataTaperFocusUnsupported;

  /// Heading for pace zones section in plan guidance
  ///
  /// In en, this message translates to:
  /// **'Pace Zones'**
  String get planGuidancePaceZonesTitle;

  /// Heading for the race guidance section
  ///
  /// In en, this message translates to:
  /// **'Race Day Guidance'**
  String get planGuidanceRaceGuidanceTitle;

  /// Title for info-only race day calendar item
  ///
  /// In en, this message translates to:
  /// **'Race Day'**
  String get raceDayInfoTitle;

  /// Subtitle for race day info calendar item
  ///
  /// In en, this message translates to:
  /// **'Race strategy and final reminders'**
  String get raceDayInfoSubtitle;

  /// Badge label for info-only race day detail
  ///
  /// In en, this message translates to:
  /// **'Info'**
  String get raceDayInfoBadge;

  /// Subtitle for race day detail screen
  ///
  /// In en, this message translates to:
  /// **'Review the plan for how to approach the race. This is guidance only, not a run to start in the app.'**
  String get raceDayInfoDetailSubtitle;

  /// Fallback copy when race guidance is missing
  ///
  /// In en, this message translates to:
  /// **'Start controlled, settle into rhythm, and finish with your strongest sustainable effort.'**
  String get raceDayInfoFallback;

  /// Label for race day execution guidance
  ///
  /// In en, this message translates to:
  /// **'Race day execution'**
  String get raceGuidanceExecutionLabel;

  /// Label for race warmup guidance
  ///
  /// In en, this message translates to:
  /// **'Warmup'**
  String get raceGuidanceWarmupLabel;

  /// Label for race split plan guidance
  ///
  /// In en, this message translates to:
  /// **'Split plan'**
  String get raceGuidanceSplitPlanLabel;

  /// Label for when to push race guidance
  ///
  /// In en, this message translates to:
  /// **'When to push'**
  String get raceGuidanceWhenToPressLabel;

  /// Label for race avoidance guidance
  ///
  /// In en, this message translates to:
  /// **'What to avoid'**
  String get raceGuidanceWhatToAvoidLabel;

  /// Label for race coaching notes
  ///
  /// In en, this message translates to:
  /// **'Coaching notes'**
  String get raceGuidanceCoachingNotesLabel;

  /// Race-day execution guidance heading
  ///
  /// In en, this message translates to:
  /// **'Race Day Execution'**
  String get planGuidanceRaceDayExecutionLabel;

  /// Warmup guidance label
  ///
  /// In en, this message translates to:
  /// **'Warmup'**
  String get planGuidanceWarmupLabel;

  /// Primary target guidance label
  ///
  /// In en, this message translates to:
  /// **'Primary target'**
  String get planGuidancePrimaryTargetLabel;

  /// Stretch target guidance label
  ///
  /// In en, this message translates to:
  /// **'Stretch target'**
  String get planGuidanceStretchTargetLabel;

  /// Split plan guidance label
  ///
  /// In en, this message translates to:
  /// **'Split plan'**
  String get planGuidanceSplitPlanLabel;

  /// Label for when to push effort guidance
  ///
  /// In en, this message translates to:
  /// **'When to push'**
  String get planGuidanceWhenToPressLabel;

  /// Label for what-to-avoid guidance
  ///
  /// In en, this message translates to:
  /// **'What to avoid'**
  String get planGuidanceWhatToAvoidLabel;

  /// Label for coaching notes guidance
  ///
  /// In en, this message translates to:
  /// **'Coaching notes'**
  String get planGuidanceCoachingNotesLabel;

  /// Label for sleep guidance notes
  ///
  /// In en, this message translates to:
  /// **'Sleep'**
  String get planGuidanceSleepNotesLabel;

  /// Label for fueling guidance notes
  ///
  /// In en, this message translates to:
  /// **'Fueling'**
  String get planGuidanceFuelingNotesLabel;

  /// Label for hydration guidance notes
  ///
  /// In en, this message translates to:
  /// **'Hydration'**
  String get planGuidanceHydrationNotesLabel;

  /// Label for taper reminders guidance
  ///
  /// In en, this message translates to:
  /// **'Taper reminders'**
  String get planGuidanceTaperRemindersLabel;

  /// Label for weather/course guidance notes
  ///
  /// In en, this message translates to:
  /// **'Weather and course'**
  String get planGuidanceWeatherCourseNotesLabel;

  /// Pace upper bound formatting
  ///
  /// In en, this message translates to:
  /// **'No faster than {zoneValue} {unit}'**
  String planGuidanceAtMostPace(String zoneValue, String unit);

  /// Pace lower bound formatting
  ///
  /// In en, this message translates to:
  /// **'No slower than {zoneValue} {unit}'**
  String planGuidanceAtLeastPace(String zoneValue, String unit);

  /// Label for strength support session rows
  ///
  /// In en, this message translates to:
  /// **'Strength'**
  String get planSupportStrengthLabel;

  /// Label for mobility support session rows
  ///
  /// In en, this message translates to:
  /// **'Mobility'**
  String get planSupportMobilityLabel;

  /// Label for drills support session rows
  ///
  /// In en, this message translates to:
  /// **'Drills'**
  String get planSupportDrillsLabel;

  /// Label for support session load field in subtitle
  ///
  /// In en, this message translates to:
  /// **'Load'**
  String get planSupportSessionLoadLabel;

  /// Label for support session timing guidance field in subtitle
  ///
  /// In en, this message translates to:
  /// **'Timing'**
  String get planSupportSessionTimingLabel;

  /// Label for support session interference rule field in subtitle
  ///
  /// In en, this message translates to:
  /// **'Interference'**
  String get planSupportSessionInterferenceLabel;

  /// Label for support session taper adjustment field in subtitle
  ///
  /// In en, this message translates to:
  /// **'Taper'**
  String get planSupportSessionTaperLabel;

  /// Support session load value label
  ///
  /// In en, this message translates to:
  /// **'Light'**
  String get supportSessionLoadLight;

  /// Support session load value label
  ///
  /// In en, this message translates to:
  /// **'Moderate'**
  String get supportSessionLoadModerate;

  /// Support session load value label
  ///
  /// In en, this message translates to:
  /// **'High'**
  String get supportSessionLoadHigh;

  /// Support session timing value label
  ///
  /// In en, this message translates to:
  /// **'On off days'**
  String get supportSessionTimingOnOffDays;

  /// Support session timing value label
  ///
  /// In en, this message translates to:
  /// **'Next day'**
  String get supportSessionTimingNextDay;

  /// Support session timing value label
  ///
  /// In en, this message translates to:
  /// **'Same day'**
  String get supportSessionTimingSameDay;

  /// Support session interference rule value label
  ///
  /// In en, this message translates to:
  /// **'Avoid day before long run'**
  String get supportSessionInterferenceAvoidDayBeforeLongRun;

  /// Support session interference rule value label
  ///
  /// In en, this message translates to:
  /// **'Avoid day before race'**
  String get supportSessionInterferenceAvoidDayBeforeRace;

  /// Support session interference rule value label
  ///
  /// In en, this message translates to:
  /// **'Avoid day before key workout'**
  String get supportSessionInterferenceAvoidDayBeforeKeyWorkout;

  /// Support session taper adjustment value label
  ///
  /// In en, this message translates to:
  /// **'Reduce load week before race'**
  String get supportSessionTaperReduceLoadWeekBeforeRace;

  /// Support session taper adjustment value label
  ///
  /// In en, this message translates to:
  /// **'Reduce load'**
  String get supportSessionTaperReduceLoad;

  /// Collapsed weekly run count label in full-plan week card
  ///
  /// In en, this message translates to:
  /// **'{value} runs'**
  String fullPlanRunsValue(int value);

  /// Title of the home/today screen
  ///
  /// In en, this message translates to:
  /// **'Today'**
  String get homeTitle;

  /// Section label for today's workout on the home screen
  ///
  /// In en, this message translates to:
  /// **'Today\'s Workout'**
  String get homeSectionTodaysWorkout;

  /// Section label for upcoming session on the home screen
  ///
  /// In en, this message translates to:
  /// **'Up Next'**
  String get homeSectionUpNext;

  /// Section label for weekly progress on the home screen
  ///
  /// In en, this message translates to:
  /// **'This Week'**
  String get homeSectionThisWeek;

  /// Quick action button to log a past run on the home screen
  ///
  /// In en, this message translates to:
  /// **'Log Past Run'**
  String get homeLogPastRun;

  /// Quick action button to view the full weekly plan on the home screen
  ///
  /// In en, this message translates to:
  /// **'Full Week'**
  String get homeFullWeek;

  /// Stat label in the workout hero card
  ///
  /// In en, this message translates to:
  /// **'Duration'**
  String get workoutDurationLabel;

  /// Stat label in the workout hero card
  ///
  /// In en, this message translates to:
  /// **'Distance'**
  String get workoutDistanceLabel;

  /// Section label inside the target guidance box in the workout hero card
  ///
  /// In en, this message translates to:
  /// **'Target Guidance'**
  String get workoutTargetGuidanceLabel;

  /// Target guidance for easy run sessions
  ///
  /// In en, this message translates to:
  /// **'Build your aerobic base for the Half Marathon. Keep the pace conversational throughout.'**
  String get sessionDescEasyRun;

  /// Target guidance for interval sessions
  ///
  /// In en, this message translates to:
  /// **'{reps}×{repDistance} @ 5K pace. {recoverySeconds}s recovery jog between each rep.'**
  String sessionDescIntervals(
    int reps,
    String repDistance,
    int recoverySeconds,
  );

  /// Target guidance for long run sessions
  ///
  /// In en, this message translates to:
  /// **'Your key long run this week. Builds the endurance needed for your Half Marathon race day.'**
  String get sessionDescLongRun;

  /// Target guidance for recovery run sessions
  ///
  /// In en, this message translates to:
  /// **'Active recovery run to flush fatigue. Keep the effort very easy — slower than you think.'**
  String get sessionDescRecoveryRun;

  /// Target guidance for tempo run sessions
  ///
  /// In en, this message translates to:
  /// **'Comfortably hard effort. You should be able to speak a few words but not hold a conversation.'**
  String get sessionDescTempoRun;

  /// Primary button in the workout hero card
  ///
  /// In en, this message translates to:
  /// **'View Workout'**
  String get workoutViewDetailsButton;

  /// Stat label for runs completed in the week progress card
  ///
  /// In en, this message translates to:
  /// **'Runs'**
  String get weekProgressRunsLabel;

  /// Stat label for volume in the week progress card
  ///
  /// In en, this message translates to:
  /// **'Volume'**
  String get weekProgressVolumeLabel;

  /// Footer message in the week progress card
  ///
  /// In en, this message translates to:
  /// **'On track to hit {totalVolume} {unit} planned'**
  String weekProgressFooter(String totalVolume, String unit);

  /// Volume unit displayed on the home week progress card
  ///
  /// In en, this message translates to:
  /// **'km'**
  String get homeVolumeUnit;

  /// Bottom nav tab label for the Today/Home tab
  ///
  /// In en, this message translates to:
  /// **'Today'**
  String get tabToday;

  /// Bottom nav tab label for the Plan tab
  ///
  /// In en, this message translates to:
  /// **'Plan'**
  String get tabPlan;

  /// Bottom nav tab label for the Progress tab
  ///
  /// In en, this message translates to:
  /// **'Progress'**
  String get tabProgress;

  /// Bottom nav tab label for the Settings tab
  ///
  /// In en, this message translates to:
  /// **'Settings'**
  String get tabSettings;

  /// Weekly plan screen title showing current week and total weeks
  ///
  /// In en, this message translates to:
  /// **'Week {week} of {total}'**
  String weeklyPlanTitle(String week, String total);

  /// Distance stat label in weekly plan summary card
  ///
  /// In en, this message translates to:
  /// **'Distance'**
  String get weeklyPlanDistanceLabel;

  /// Time stat label in weekly plan summary card
  ///
  /// In en, this message translates to:
  /// **'Time'**
  String get weeklyPlanTimeLabel;

  /// Runs stat label in weekly plan summary card
  ///
  /// In en, this message translates to:
  /// **'Runs'**
  String get weeklyPlanRunsLabel;

  /// Schedule section label in weekly plan
  ///
  /// In en, this message translates to:
  /// **'Schedule'**
  String get weeklyPlanScheduleLabel;

  /// Rest day session title
  ///
  /// In en, this message translates to:
  /// **'Rest'**
  String get weeklyPlanRestTitle;

  /// Rest day subtitle text
  ///
  /// In en, this message translates to:
  /// **'Recovery day'**
  String get weeklyPlanRestSubtitle;

  /// Badge label on today's session row
  ///
  /// In en, this message translates to:
  /// **'Now'**
  String get weeklyPlanNowBadge;

  /// View full plan button label
  ///
  /// In en, this message translates to:
  /// **'View Full Plan'**
  String get weeklyPlanViewFullPlan;

  /// Easy run session type name
  ///
  /// In en, this message translates to:
  /// **'Easy Run'**
  String get weeklyPlanSessionEasyRun;

  /// Intervals session type name
  ///
  /// In en, this message translates to:
  /// **'Intervals'**
  String get weeklyPlanSessionIntervals;

  /// Long run session type name
  ///
  /// In en, this message translates to:
  /// **'Long Run'**
  String get weeklyPlanSessionLongRun;

  /// Recovery run session type name
  ///
  /// In en, this message translates to:
  /// **'Recovery Run'**
  String get weeklyPlanSessionRecoveryRun;

  /// Progression run session type name
  ///
  /// In en, this message translates to:
  /// **'Progression Run'**
  String get sessionTypeProgressionRun;

  /// Hill repeats session type name
  ///
  /// In en, this message translates to:
  /// **'Hill Repeats'**
  String get sessionTypeHillRepeats;

  /// Fartlek session type name
  ///
  /// In en, this message translates to:
  /// **'Fartlek'**
  String get sessionTypeFartlek;

  /// Threshold run session type name
  ///
  /// In en, this message translates to:
  /// **'Threshold Run'**
  String get sessionTypeThresholdRun;

  /// Race pace run session type name
  ///
  /// In en, this message translates to:
  /// **'Race Pace Run'**
  String get sessionTypeRacePaceRun;

  /// Cross training session type name
  ///
  /// In en, this message translates to:
  /// **'Cross Training'**
  String get sessionTypeCrossTraining;

  /// Rest day session type name
  ///
  /// In en, this message translates to:
  /// **'Rest Day'**
  String get sessionTypeRestDay;

  /// Label for the endurance session category
  ///
  /// In en, this message translates to:
  /// **'Endurance'**
  String get sessionCategoryEndurance;

  /// Label for the speed work session category
  ///
  /// In en, this message translates to:
  /// **'Speed Work'**
  String get sessionCategorySpeedWork;

  /// Label for the threshold session category
  ///
  /// In en, this message translates to:
  /// **'Threshold'**
  String get sessionCategoryThreshold;

  /// Label for the race-specific session category
  ///
  /// In en, this message translates to:
  /// **'Race Specific'**
  String get sessionCategoryRaceSpecific;

  /// Label for the recovery session category
  ///
  /// In en, this message translates to:
  /// **'Recovery'**
  String get sessionCategoryRecovery;

  /// Label for the rest session category
  ///
  /// In en, this message translates to:
  /// **'Rest'**
  String get sessionCategoryRest;

  /// Monday abbreviation in weekly plan
  ///
  /// In en, this message translates to:
  /// **'Mon'**
  String get weeklyPlanDayMon;

  /// Tuesday abbreviation in weekly plan
  ///
  /// In en, this message translates to:
  /// **'Tue'**
  String get weeklyPlanDayTue;

  /// Wednesday abbreviation in weekly plan
  ///
  /// In en, this message translates to:
  /// **'Wed'**
  String get weeklyPlanDayWed;

  /// Thursday abbreviation in weekly plan
  ///
  /// In en, this message translates to:
  /// **'Thu'**
  String get weeklyPlanDayThu;

  /// Friday abbreviation in weekly plan
  ///
  /// In en, this message translates to:
  /// **'Fri'**
  String get weeklyPlanDayFri;

  /// Saturday abbreviation in weekly plan
  ///
  /// In en, this message translates to:
  /// **'Sat'**
  String get weeklyPlanDaySat;

  /// Sunday abbreviation in weekly plan
  ///
  /// In en, this message translates to:
  /// **'Sun'**
  String get weeklyPlanDaySun;

  /// Label for today's date box in weekly plan
  ///
  /// In en, this message translates to:
  /// **'Today'**
  String get weeklyPlanDayToday;

  /// Progress screen title
  ///
  /// In en, this message translates to:
  /// **'Progress'**
  String get progressTitle;

  /// Progress screen subtitle
  ///
  /// In en, this message translates to:
  /// **'You\'re building a solid habit. Keep it up.'**
  String get progressSubtitle;

  /// Subtitle on the streak banner
  ///
  /// In en, this message translates to:
  /// **'You\'re staying consistently active.'**
  String get progressStreakBannerSubtitle;

  /// Weekly volume chart section title
  ///
  /// In en, this message translates to:
  /// **'Weekly Volume'**
  String get progressWeeklyVolumeTitle;

  /// Trending up label in volume chart
  ///
  /// In en, this message translates to:
  /// **'Trending Up'**
  String get progressTrendingUp;

  /// Label below runs counter in volume chart
  ///
  /// In en, this message translates to:
  /// **'runs this week'**
  String get progressRunsThisWeek;

  /// Distance stat label
  ///
  /// In en, this message translates to:
  /// **'Distance'**
  String get progressDistanceLabel;

  /// Time stat label
  ///
  /// In en, this message translates to:
  /// **'Time'**
  String get progressTimeLabel;

  /// Streak stat label
  ///
  /// In en, this message translates to:
  /// **'Streak'**
  String get progressStreakLabel;

  /// Runs stat label
  ///
  /// In en, this message translates to:
  /// **'Runs'**
  String get progressRunsLabel;

  /// Completed label under runs count
  ///
  /// In en, this message translates to:
  /// **'Completed'**
  String get progressRunsCompleted;

  /// Streak subtitle below streak count
  ///
  /// In en, this message translates to:
  /// **'{count} weeks in a row'**
  String progressStreakSubtitle(String count);

  /// Upward trend label on stat tiles
  ///
  /// In en, this message translates to:
  /// **'▲ {percent}% vs last mo'**
  String progressTrendUp(String percent);

  /// Downward trend label on stat tiles
  ///
  /// In en, this message translates to:
  /// **'▼ {percent}% vs last mo'**
  String progressTrendDown(String percent);

  /// Weeks unit abbreviation
  ///
  /// In en, this message translates to:
  /// **'wks'**
  String get progressWeeksUnit;

  /// Hour unit abbreviation
  ///
  /// In en, this message translates to:
  /// **'h'**
  String get progressHourUnit;

  /// Minute unit abbreviation
  ///
  /// In en, this message translates to:
  /// **'m'**
  String get progressMinuteUnit;

  /// Longest run card title
  ///
  /// In en, this message translates to:
  /// **'Longest Run'**
  String get progressLongestRunTitle;

  /// Longest run improvement since plan start
  ///
  /// In en, this message translates to:
  /// **'+{distance} since start'**
  String progressLongestRunImproved(String distance);

  /// Recent sessions section title
  ///
  /// In en, this message translates to:
  /// **'Recent Sessions'**
  String get progressRecentSessionsTitle;

  /// View all sessions link
  ///
  /// In en, this message translates to:
  /// **'View All ›'**
  String get progressViewAll;

  /// Title of the completed sessions screen
  ///
  /// In en, this message translates to:
  /// **'Completed Sessions'**
  String get completedSessionsTitle;

  /// Summary text shown at the top of the completed sessions screen
  ///
  /// In en, this message translates to:
  /// **'{count} sessions completed'**
  String completedSessionsSummary(String count);

  /// Empty state message for the completed sessions screen
  ///
  /// In en, this message translates to:
  /// **'No completed sessions yet'**
  String get completedSessionsEmpty;

  /// Tempo run session type name
  ///
  /// In en, this message translates to:
  /// **'Tempo Run'**
  String get progressSessionTempoRun;

  /// Tempo run session type name
  ///
  /// In en, this message translates to:
  /// **'Tempo Run'**
  String get sessionTypeTempoRun;

  /// Yesterday relative date label
  ///
  /// In en, this message translates to:
  /// **'Yesterday'**
  String get progressYesterday;

  /// Tuesday label for recent session meta
  ///
  /// In en, this message translates to:
  /// **'Tuesday'**
  String get progressTuesdayLabel;

  /// Last Sunday label for recent session meta
  ///
  /// In en, this message translates to:
  /// **'Last Sunday'**
  String get progressLastSunday;

  /// Week label prefix in volume chart (W1, W2...). S for Spanish (Semana).
  ///
  /// In en, this message translates to:
  /// **'W'**
  String get progressWeekPrefix;

  /// Fallback profile name shown in settings when no name is stored
  ///
  /// In en, this message translates to:
  /// **'User Name'**
  String get profileDefaultName;

  /// Short week label used in the home header
  ///
  /// In en, this message translates to:
  /// **'Week {week}'**
  String profileWeekShort(String week);

  /// Full week label used in the settings profile card
  ///
  /// In en, this message translates to:
  /// **'Week {week} of {total}'**
  String profileWeekFull(String week, String total);

  /// Training plan effort label: easy
  ///
  /// In en, this message translates to:
  /// **'Easy'**
  String get trainingPlanEffortEasy;

  /// Training plan effort label: moderate
  ///
  /// In en, this message translates to:
  /// **'Moderate'**
  String get trainingPlanEffortModerate;

  /// Training plan effort label: hard
  ///
  /// In en, this message translates to:
  /// **'Hard'**
  String get trainingPlanEffortHard;

  /// Training plan effort label: very easy
  ///
  /// In en, this message translates to:
  /// **'Very Easy'**
  String get trainingPlanEffortVeryEasy;

  /// Label for a canonical generated session change reason
  ///
  /// In en, this message translates to:
  /// **'Why this session changed'**
  String get sessionChangeReasonLabel;

  /// Canonical reason for a race-week session adjustment
  ///
  /// In en, this message translates to:
  /// **'Reduced for race week.'**
  String get changeReasonRaceWeek;

  /// Canonical reason for a taper session adjustment
  ///
  /// In en, this message translates to:
  /// **'Reduced for taper and race readiness.'**
  String get changeReasonTaper;

  /// Canonical reason for a deload session adjustment
  ///
  /// In en, this message translates to:
  /// **'Reduced for a recovery week.'**
  String get changeReasonDeload;

  /// Canonical reason for rest on an unselected weekday
  ///
  /// In en, this message translates to:
  /// **'Rest day: {day} is not one of your selected running days.'**
  String changeReasonUnselectedWeekday(String day);

  /// Canonical reason for a health-based session adjustment
  ///
  /// In en, this message translates to:
  /// **'Reduced to respect your health guardrails.'**
  String get changeReasonHealthGuardrail;

  /// Canonical reason for a recovery-based session adjustment
  ///
  /// In en, this message translates to:
  /// **'Reduced to protect your recovery.'**
  String get changeReasonRecoveryGuardrail;

  /// Canonical reason for an infeasible-week session adjustment
  ///
  /// In en, this message translates to:
  /// **'Adjusted to keep this week manageable.'**
  String get changeReasonInfeasibleWeek;

  /// Canonical reason for rest before a long run
  ///
  /// In en, this message translates to:
  /// **'Rest before your long run.'**
  String get changeReasonBeforeLongRun;

  /// Canonical reason for a scheduled rest session
  ///
  /// In en, this message translates to:
  /// **'Scheduled rest supports your training balance.'**
  String get changeReasonScheduledRest;

  /// Canonical reason for a quality-work budget adjustment
  ///
  /// In en, this message translates to:
  /// **'Easy or rest work keeps quality training within this week\'s limit.'**
  String get changeReasonQualityBudget;

  /// Completed session subtitle with completion time
  ///
  /// In en, this message translates to:
  /// **'Completed · {time}'**
  String sessionCompletedAt(String time);

  /// Progress summary on the weekly calendar card
  ///
  /// In en, this message translates to:
  /// **'{completed} of {total} sessions done'**
  String weeklyCalendarSessionsDone(String completed, String total);

  /// Label for the current week stats card inside the volume chart
  ///
  /// In en, this message translates to:
  /// **'CURRENT WEEK'**
  String get progressCurrentWeek;

  /// Elevation stat label in the current week stats card
  ///
  /// In en, this message translates to:
  /// **'Elevation'**
  String get progressElevationLabel;

  /// Footer link in the weekly volume chart card
  ///
  /// In en, this message translates to:
  /// **'See Full Data'**
  String get progressSeeFullData;

  /// Settings screen title
  ///
  /// In en, this message translates to:
  /// **'Settings'**
  String get settingsTitle;

  /// General section header on settings screen
  ///
  /// In en, this message translates to:
  /// **'General'**
  String get settingsGeneralSection;

  /// Account row label on settings screen
  ///
  /// In en, this message translates to:
  /// **'Account'**
  String get settingsAccount;

  /// Integrations row label on settings screen
  ///
  /// In en, this message translates to:
  /// **'Integrations'**
  String get settingsIntegrations;

  /// Available integrations section header on integrations settings screen
  ///
  /// In en, this message translates to:
  /// **'Available Integrations'**
  String get settingsAvailableIntegrationsSection;

  /// Apple Health integration row label
  ///
  /// In en, this message translates to:
  /// **'Apple Health'**
  String get settingsAppleHealth;

  /// Message shown when Apple Health permission is denied
  ///
  /// In en, this message translates to:
  /// **'Apple Health access was denied. You can enable it in Settings.'**
  String get settingsHealthExportPermissionDenied;

  /// Button label to open device settings for Apple Health permission
  ///
  /// In en, this message translates to:
  /// **'Open Settings'**
  String get settingsHealthExportOpenSettings;

  /// Health Connect integration row label
  ///
  /// In en, this message translates to:
  /// **'Health Connect'**
  String get settingsHealthConnect;

  /// Strava integration row label in settings integrations screen
  ///
  /// In en, this message translates to:
  /// **'Strava'**
  String get settingsStrava;

  /// Snackbar text shown after successful Strava connect from settings
  ///
  /// In en, this message translates to:
  /// **'Strava connected.'**
  String get settingsStravaConnectSuccess;

  /// Snackbar text shown when Strava connect fails from settings
  ///
  /// In en, this message translates to:
  /// **'We couldn\'t connect Strava right now.'**
  String get settingsStravaConnectError;

  /// Snackbar text shown after successful Strava disconnect from settings
  ///
  /// In en, this message translates to:
  /// **'Strava disconnected.'**
  String get settingsStravaDisconnectSuccess;

  /// Snackbar text shown when Strava disconnect fails from settings
  ///
  /// In en, this message translates to:
  /// **'We couldn\'t disconnect Strava right now.'**
  String get settingsStravaDisconnectError;

  /// Profile section header on account settings screen
  ///
  /// In en, this message translates to:
  /// **'Profile'**
  String get settingsAccountProfileSection;

  /// Security section header on account settings screen
  ///
  /// In en, this message translates to:
  /// **'Security'**
  String get settingsAccountSecuritySection;

  /// Name row label on account settings screen
  ///
  /// In en, this message translates to:
  /// **'Name'**
  String get settingsAccountNameLabel;

  /// Sex row label on account settings screen
  ///
  /// In en, this message translates to:
  /// **'Sex'**
  String get settingsAccountSexLabel;

  /// Placeholder value when an account field has not been set
  ///
  /// In en, this message translates to:
  /// **'Not set'**
  String get settingsAccountNotSet;

  /// Title shown on placeholder account security screens
  ///
  /// In en, this message translates to:
  /// **'Coming soon'**
  String get settingsAccountSecurityUnavailableTitle;

  /// Subtitle shown on the placeholder email screen inside account settings
  ///
  /// In en, this message translates to:
  /// **'Email changes will be available when account authentication is connected.'**
  String get settingsAccountEmailUnavailableSubtitle;

  /// Subtitle shown on the placeholder password screen inside account settings
  ///
  /// In en, this message translates to:
  /// **'Password changes will be available when account authentication is connected.'**
  String get settingsAccountPasswordUnavailableSubtitle;

  /// Plan & Goals section header
  ///
  /// In en, this message translates to:
  /// **'Plan & Goals'**
  String get settingsPlanGoalsSection;

  /// Row label to update training plan info
  ///
  /// In en, this message translates to:
  /// **'Update Plan Info'**
  String get settingsUpdatePlanInfo;

  /// Settings row label to edit the current goal
  ///
  /// In en, this message translates to:
  /// **'Edit Goal'**
  String get settingsEditGoal;

  /// Settings row label to create a new goal
  ///
  /// In en, this message translates to:
  /// **'New Goal'**
  String get settingsNewGoal;

  /// Settings row label to edit the training schedule
  ///
  /// In en, this message translates to:
  /// **'Change Schedule'**
  String get settingsChangeSchedule;

  /// Goal section label on the settings review screen
  ///
  /// In en, this message translates to:
  /// **'Goal'**
  String get settingsSummaryGoalSection;

  /// Training section label on the settings review screen
  ///
  /// In en, this message translates to:
  /// **'Training Preferences'**
  String get settingsSummaryTrainingSection;

  /// Title on the intro screen before editing the current goal
  ///
  /// In en, this message translates to:
  /// **'Update the goal you are already training for'**
  String get settingsEditGoalIntroTitle;

  /// Subtitle on the intro screen before editing the current goal
  ///
  /// In en, this message translates to:
  /// **'You can review your race and date before saving the changes.'**
  String get settingsEditGoalIntroSubtitle;

  /// First explainer item for edit goal intro screen
  ///
  /// In en, this message translates to:
  /// **'Adjust your race distance.'**
  String get settingsEditGoalIntroPointRace;

  /// Second explainer item for edit goal intro screen
  ///
  /// In en, this message translates to:
  /// **'Update the race date if your timeline has changed.'**
  String get settingsEditGoalIntroPointDate;

  /// Third explainer item for edit goal intro screen
  ///
  /// In en, this message translates to:
  /// **'Review the race details before saving.'**
  String get settingsEditGoalIntroPointPriority;

  /// Training preferences explainer item for edit goal intro screen
  ///
  /// In en, this message translates to:
  /// **'Review your training preferences before finishing the update.'**
  String get settingsEditGoalIntroPointTraining;

  /// Title on the intro screen before creating a new goal
  ///
  /// In en, this message translates to:
  /// **'Set a brand-new goal for your training'**
  String get settingsNewGoalIntroTitle;

  /// Subtitle on the intro screen before creating a new goal
  ///
  /// In en, this message translates to:
  /// **'This flow starts fresh so you can choose a different race and save a new goal for your plan.'**
  String get settingsNewGoalIntroSubtitle;

  /// First explainer item for new goal intro screen
  ///
  /// In en, this message translates to:
  /// **'Choose a new race distance.'**
  String get settingsNewGoalIntroPointRace;

  /// Second explainer item for new goal intro screen
  ///
  /// In en, this message translates to:
  /// **'Set a new date and timeline for the goal.'**
  String get settingsNewGoalIntroPointDate;

  /// Third explainer item for new goal intro screen
  ///
  /// In en, this message translates to:
  /// **'Save a fresh goal without changing your schedule here.'**
  String get settingsNewGoalIntroPointPlan;

  /// Training preferences explainer item for new goal intro screen
  ///
  /// In en, this message translates to:
  /// **'Set the training preferences you want to use with this goal.'**
  String get settingsNewGoalIntroPointTraining;

  /// No description provided for @newGoalManualResultTitle.
  ///
  /// In en, this message translates to:
  /// **'Enter a recent result'**
  String get newGoalManualResultTitle;

  /// No description provided for @newGoalManualResultSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Use a recent hard effort. This sets an estimate range; it does not change your workout paces directly.'**
  String get newGoalManualResultSubtitle;

  /// No description provided for @newGoalResultDistance.
  ///
  /// In en, this message translates to:
  /// **'Distance'**
  String get newGoalResultDistance;

  /// No description provided for @newGoalResultDistanceHint.
  ///
  /// In en, this message translates to:
  /// **'Kilometers, for example 5'**
  String get newGoalResultDistanceHint;

  /// No description provided for @newGoalResultTime.
  ///
  /// In en, this message translates to:
  /// **'Time'**
  String get newGoalResultTime;

  /// No description provided for @newGoalResultTimeHint.
  ///
  /// In en, this message translates to:
  /// **'HH:MM:SS'**
  String get newGoalResultTimeHint;

  /// No description provided for @newGoalResultDate.
  ///
  /// In en, this message translates to:
  /// **'When did you run it?'**
  String get newGoalResultDate;

  /// No description provided for @newGoalHardEffortQuestion.
  ///
  /// In en, this message translates to:
  /// **'Was this a hard, sustained effort?'**
  String get newGoalHardEffortQuestion;

  /// No description provided for @newGoalManualResultValidation.
  ///
  /// In en, this message translates to:
  /// **'Enter a positive distance, a time in HH:MM:SS, and the date of a hard effort.'**
  String get newGoalManualResultValidation;

  /// No description provided for @newGoalManualResultSubmissionError.
  ///
  /// In en, this message translates to:
  /// **'That result could not be used yet. Please try again.'**
  String get newGoalManualResultSubmissionError;

  /// No description provided for @newGoalManualResultUseButton.
  ///
  /// In en, this message translates to:
  /// **'Use this result'**
  String get newGoalManualResultUseButton;

  /// No description provided for @newGoalFitnessCheckTitle.
  ///
  /// In en, this message translates to:
  /// **'Let’s ground this in your running'**
  String get newGoalFitnessCheckTitle;

  /// No description provided for @newGoalFitnessCheckSubtitle.
  ///
  /// In en, this message translates to:
  /// **'We need one recent hard effort before we estimate this goal. You can use a recent run, enter a result, or schedule a benchmark.'**
  String get newGoalFitnessCheckSubtitle;

  /// No description provided for @newGoalEnterRecentResult.
  ///
  /// In en, this message translates to:
  /// **'Enter a recent result'**
  String get newGoalEnterRecentResult;

  /// No description provided for @newGoalReviewChangesTitle.
  ///
  /// In en, this message translates to:
  /// **'Review changes'**
  String get newGoalReviewChangesTitle;

  /// No description provided for @newGoalReviewChangesSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Review your {flowLabel} details and training preferences before saving them.'**
  String newGoalReviewChangesSubtitle(String flowLabel);

  /// No description provided for @newGoalReviewYourSetup.
  ///
  /// In en, this message translates to:
  /// **'Review your setup'**
  String get newGoalReviewYourSetup;

  /// No description provided for @newGoalBuildPlanPreview.
  ///
  /// In en, this message translates to:
  /// **'Build proposed plan preview'**
  String get newGoalBuildPlanPreview;

  /// No description provided for @newGoalSummaryGoalSection.
  ///
  /// In en, this message translates to:
  /// **'Goal'**
  String get newGoalSummaryGoalSection;

  /// No description provided for @newGoalSummaryTrainingSection.
  ///
  /// In en, this message translates to:
  /// **'Training preferences'**
  String get newGoalSummaryTrainingSection;

  /// No description provided for @newGoalAcceptChanges.
  ///
  /// In en, this message translates to:
  /// **'Save changes'**
  String get newGoalAcceptChanges;

  /// No description provided for @newGoalViewPlan.
  ///
  /// In en, this message translates to:
  /// **'View Plan'**
  String get newGoalViewPlan;

  /// No description provided for @newGoalErrorAuth.
  ///
  /// In en, this message translates to:
  /// **'Sign in again to continue with this goal.'**
  String get newGoalErrorAuth;

  /// No description provided for @newGoalErrorInvalid.
  ///
  /// In en, this message translates to:
  /// **'Check the goal details and try again.'**
  String get newGoalErrorInvalid;

  /// No description provided for @newGoalErrorTimeout.
  ///
  /// In en, this message translates to:
  /// **'The preview took too long. Try again.'**
  String get newGoalErrorTimeout;

  /// No description provided for @newGoalErrorStale.
  ///
  /// In en, this message translates to:
  /// **'Your active plan changed. Generate a fresh preview.'**
  String get newGoalErrorStale;

  /// No description provided for @newGoalErrorExpired.
  ///
  /// In en, this message translates to:
  /// **'This preview expired. Generate a fresh one.'**
  String get newGoalErrorExpired;

  /// No description provided for @newGoalErrorConflict.
  ///
  /// In en, this message translates to:
  /// **'This preview can no longer be applied.'**
  String get newGoalErrorConflict;

  /// No description provided for @newGoalErrorParse.
  ///
  /// In en, this message translates to:
  /// **'We could not read the proposed plan.'**
  String get newGoalErrorParse;

  /// No description provided for @newGoalErrorGeneric.
  ///
  /// In en, this message translates to:
  /// **'Something went wrong. Try again.'**
  String get newGoalErrorGeneric;

  /// No description provided for @newGoalNoDate.
  ///
  /// In en, this message translates to:
  /// **'No fixed date'**
  String get newGoalNoDate;

  /// No description provided for @newGoalDiscard.
  ///
  /// In en, this message translates to:
  /// **'Discard draft changes'**
  String get newGoalDiscard;

  /// No description provided for @newGoalPreviewLoading.
  ///
  /// In en, this message translates to:
  /// **'Building your proposed plan preview…'**
  String get newGoalPreviewLoading;

  /// No description provided for @newGoalNoFixedDate.
  ///
  /// In en, this message translates to:
  /// **'No fixed date'**
  String get newGoalNoFixedDate;

  /// No description provided for @newGoalReplaceCurrentPlan.
  ///
  /// In en, this message translates to:
  /// **'Replace current plan?'**
  String get newGoalReplaceCurrentPlan;

  /// No description provided for @newGoalReplaceCurrentPlanSubtitle.
  ///
  /// In en, this message translates to:
  /// **'This will apply the candidate plan and replace your currently active plan.'**
  String get newGoalReplaceCurrentPlanSubtitle;

  /// No description provided for @newGoalFullPlanTitle.
  ///
  /// In en, this message translates to:
  /// **'Full proposed plan'**
  String get newGoalFullPlanTitle;

  /// No description provided for @newGoalFullPlanNote.
  ///
  /// In en, this message translates to:
  /// **'This is the full {count}-week candidate plan generated from your settings and goal update. Complete sessions already marked as done remain preserved.'**
  String newGoalFullPlanNote(int count);

  /// No description provided for @newGoalComparisonSection.
  ///
  /// In en, this message translates to:
  /// **'Goal comparison'**
  String get newGoalComparisonSection;

  /// No description provided for @newGoalCurrentGoalLabel.
  ///
  /// In en, this message translates to:
  /// **'Your current goal'**
  String get newGoalCurrentGoalLabel;

  /// No description provided for @newGoalProposedLabel.
  ///
  /// In en, this message translates to:
  /// **'Proposed goal'**
  String get newGoalProposedLabel;

  /// No description provided for @newGoalProposalTitle.
  ///
  /// In en, this message translates to:
  /// **'New plan preview'**
  String get newGoalProposalTitle;

  /// No description provided for @newGoalProposalTimelineTitle.
  ///
  /// In en, this message translates to:
  /// **'Plan timeline'**
  String get newGoalProposalTimelineTitle;

  /// No description provided for @newGoalProposalTimelineStart.
  ///
  /// In en, this message translates to:
  /// **'Start date'**
  String get newGoalProposalTimelineStart;

  /// No description provided for @newGoalProposalTimelineEnd.
  ///
  /// In en, this message translates to:
  /// **'End date'**
  String get newGoalProposalTimelineEnd;

  /// No description provided for @newGoalProposalTimelineWeeks.
  ///
  /// In en, this message translates to:
  /// **'Weeks'**
  String get newGoalProposalTimelineWeeks;

  /// No description provided for @newGoalProposalTimelineMode.
  ///
  /// In en, this message translates to:
  /// **'Timeline mode'**
  String get newGoalProposalTimelineMode;

  /// No description provided for @newGoalProposalRhythmTitle.
  ///
  /// In en, this message translates to:
  /// **'Weekly rhythm'**
  String get newGoalProposalRhythmTitle;

  /// No description provided for @newGoalProposalRhythmSummary.
  ///
  /// In en, this message translates to:
  /// **'First proposed week'**
  String get newGoalProposalRhythmSummary;

  /// No description provided for @newGoalProposalRhythmNoSessions.
  ///
  /// In en, this message translates to:
  /// **'No scheduled training sessions in the first week'**
  String get newGoalProposalRhythmNoSessions;

  /// No description provided for @newGoalProposalPhaseStrategyTitle.
  ///
  /// In en, this message translates to:
  /// **'Phase strategy'**
  String get newGoalProposalPhaseStrategyTitle;

  /// No description provided for @newGoalProposalNoPhaseStrategy.
  ///
  /// In en, this message translates to:
  /// **'Phase strategy is unavailable for this plan'**
  String get newGoalProposalNoPhaseStrategy;

  /// No description provided for @newGoalProposalModeShortFixedDate.
  ///
  /// In en, this message translates to:
  /// **'Short fixed date'**
  String get newGoalProposalModeShortFixedDate;

  /// No description provided for @newGoalProposalModeNoFixedDate.
  ///
  /// In en, this message translates to:
  /// **'No fixed date'**
  String get newGoalProposalModeNoFixedDate;

  /// No description provided for @newGoalProposalEstimateTitle.
  ///
  /// In en, this message translates to:
  /// **'Estimated finish window'**
  String get newGoalProposalEstimateTitle;

  /// No description provided for @newGoalProposalPlanSummary.
  ///
  /// In en, this message translates to:
  /// **'{weekCount} week plan with {sessionCount} sessions'**
  String newGoalProposalPlanSummary(int weekCount, int sessionCount);

  /// No description provided for @newGoalProposalConsequences.
  ///
  /// In en, this message translates to:
  /// **'Impact on your current plan'**
  String get newGoalProposalConsequences;

  /// No description provided for @newGoalProposalConsequencesBody.
  ///
  /// In en, this message translates to:
  /// **'Your completed progress is preserved. Remaining workouts in your current plan are replaced only after you approve this new plan.'**
  String get newGoalProposalConsequencesBody;

  /// No description provided for @newGoalProposalModeLongTerm.
  ///
  /// In en, this message translates to:
  /// **'Long-term'**
  String get newGoalProposalModeLongTerm;

  /// No description provided for @newGoalProposalModeShortTerm.
  ///
  /// In en, this message translates to:
  /// **'Short-term'**
  String get newGoalProposalModeShortTerm;

  /// No description provided for @newGoalProposalModeMediumTerm.
  ///
  /// In en, this message translates to:
  /// **'Medium-term'**
  String get newGoalProposalModeMediumTerm;

  /// No description provided for @newGoalProposalModeStandard.
  ///
  /// In en, this message translates to:
  /// **'Standard'**
  String get newGoalProposalModeStandard;

  /// No description provided for @newGoalProposalModeAbbreviated.
  ///
  /// In en, this message translates to:
  /// **'Abbreviated'**
  String get newGoalProposalModeAbbreviated;

  /// No description provided for @newGoalProposalModeRaceSupport.
  ///
  /// In en, this message translates to:
  /// **'Race support'**
  String get newGoalProposalModeRaceSupport;

  /// No description provided for @newGoalKeepCurrentPlan.
  ///
  /// In en, this message translates to:
  /// **'Keep current plan'**
  String get newGoalKeepCurrentPlan;

  /// No description provided for @newGoalReplaceCurrentPlanBody.
  ///
  /// In en, this message translates to:
  /// **'Your completed progress is kept and will not be restored if changed. After you approve, remaining current-plan workouts are replaced with your candidate plan, and this action cannot be undone.'**
  String get newGoalReplaceCurrentPlanBody;

  /// No description provided for @newGoalEndsOn.
  ///
  /// In en, this message translates to:
  /// **'Ends {date}'**
  String newGoalEndsOn(String date);

  /// No description provided for @newGoalTotalWeeks.
  ///
  /// In en, this message translates to:
  /// **'{count} total weeks'**
  String newGoalTotalWeeks(int count);

  /// No description provided for @newGoalEstimatedFinishRange.
  ///
  /// In en, this message translates to:
  /// **'{faster} to {slower}'**
  String newGoalEstimatedFinishRange(String faster, String slower);

  /// No description provided for @newGoalEstimateConfidence.
  ///
  /// In en, this message translates to:
  /// **'Confidence {confidence} based on your recent data'**
  String newGoalEstimateConfidence(String confidence);

  /// No description provided for @newGoalImpactSection.
  ///
  /// In en, this message translates to:
  /// **'Plan impact'**
  String get newGoalImpactSection;

  /// No description provided for @newGoalNextTwoWeeks.
  ///
  /// In en, this message translates to:
  /// **'Your next two weeks'**
  String get newGoalNextTwoWeeks;

  /// No description provided for @newGoalRecommendedResult.
  ///
  /// In en, this message translates to:
  /// **'Suggested recent results'**
  String get newGoalRecommendedResult;

  /// No description provided for @newGoalSafeDatesLabel.
  ///
  /// In en, this message translates to:
  /// **'Recommended dates'**
  String get newGoalSafeDatesLabel;

  /// No description provided for @newGoalNoSafeDates.
  ///
  /// In en, this message translates to:
  /// **'There are no safe benchmark dates in this plan right now. Enter a recent result instead.'**
  String get newGoalNoSafeDates;

  /// No description provided for @newGoalNoDateNote.
  ///
  /// In en, this message translates to:
  /// **'We will use a standard build without a race-specific taper.'**
  String get newGoalNoDateNote;

  /// No description provided for @newGoalScheduleAssessmentButton.
  ///
  /// In en, this message translates to:
  /// **'Schedule fitness check'**
  String get newGoalScheduleAssessmentButton;

  /// No description provided for @newGoalRetry.
  ///
  /// In en, this message translates to:
  /// **'Try again'**
  String get newGoalRetry;

  /// No description provided for @newGoalInProgressTitle.
  ///
  /// In en, this message translates to:
  /// **'Fitness check scheduled'**
  String get newGoalInProgressTitle;

  /// No description provided for @newGoalInProgressSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Your current plan stays unchanged. Add the result when you have completed it to continue creating your plan.'**
  String get newGoalInProgressSubtitle;

  /// No description provided for @newGoalCancelAssessment.
  ///
  /// In en, this message translates to:
  /// **'Cancel fitness check'**
  String get newGoalCancelAssessment;

  /// No description provided for @newGoalPreviewExpired.
  ///
  /// In en, this message translates to:
  /// **'This preview has expired and cannot be applied.'**
  String get newGoalPreviewExpired;

  /// No description provided for @newGoalFreshPreview.
  ///
  /// In en, this message translates to:
  /// **'Generate a fresh preview'**
  String get newGoalFreshPreview;

  /// No description provided for @newGoalFullPlanUnavailable.
  ///
  /// In en, this message translates to:
  /// **'No proposal plan is available for this goal yet. Return and generate one first.'**
  String get newGoalFullPlanUnavailable;

  /// No description provided for @newGoalSuccessTitle.
  ///
  /// In en, this message translates to:
  /// **'Your plan is ready'**
  String get newGoalSuccessTitle;

  /// No description provided for @newGoalSuccessSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Your completed sessions are preserved. The new plan starts at your next unfinished session.'**
  String get newGoalSuccessSubtitle;

  /// No description provided for @newGoalSuccessPreservedProgress.
  ///
  /// In en, this message translates to:
  /// **'{count} completed sessions preserved'**
  String newGoalSuccessPreservedProgress(int count);

  /// No description provided for @newGoalSuccessNextSession.
  ///
  /// In en, this message translates to:
  /// **'Next session: {date} · {sessionType}'**
  String newGoalSuccessNextSession(String date, String sessionType);

  /// No description provided for @newGoalViewFullPlan.
  ///
  /// In en, this message translates to:
  /// **'View full plan'**
  String get newGoalViewFullPlan;

  /// No description provided for @newGoalViewFullProposedPlan.
  ///
  /// In en, this message translates to:
  /// **'View full proposed plan'**
  String get newGoalViewFullProposedPlan;

  /// No description provided for @newGoalEstimateSource.
  ///
  /// In en, this message translates to:
  /// **'Source: {source}'**
  String newGoalEstimateSource(String source);

  /// No description provided for @newGoalEstimateSourceRaceEstimator.
  ///
  /// In en, this message translates to:
  /// **'Estimated from your recent race-target model.'**
  String get newGoalEstimateSourceRaceEstimator;

  /// No description provided for @newGoalEstimateSourceManual.
  ///
  /// In en, this message translates to:
  /// **'Estimated from your manual result.'**
  String get newGoalEstimateSourceManual;

  /// No description provided for @newGoalEstimateSourceStrava.
  ///
  /// In en, this message translates to:
  /// **'Estimated from your Strava data.'**
  String get newGoalEstimateSourceStrava;

  /// No description provided for @newGoalEstimateSourceServer.
  ///
  /// In en, this message translates to:
  /// **'Estimated from the server recommendation.'**
  String get newGoalEstimateSourceServer;

  /// No description provided for @newGoalEstimateSourceUnknown.
  ///
  /// In en, this message translates to:
  /// **'estimated from your profile'**
  String get newGoalEstimateSourceUnknown;

  /// No description provided for @newGoalWeekLabel.
  ///
  /// In en, this message translates to:
  /// **'Week {week}'**
  String newGoalWeekLabel(int week);

  /// No description provided for @newGoalPreservedCount.
  ///
  /// In en, this message translates to:
  /// **'{count} sessions preserved'**
  String newGoalPreservedCount(int count);

  /// No description provided for @newGoalSuggestedActivity.
  ///
  /// In en, this message translates to:
  /// **'{date} · {distance} km in {time}'**
  String newGoalSuggestedActivity(String date, String distance, String time);

  /// No description provided for @newGoalUseThisActivity.
  ///
  /// In en, this message translates to:
  /// **'Use this result'**
  String get newGoalUseThisActivity;

  /// No description provided for @newGoalConfidenceHigh.
  ///
  /// In en, this message translates to:
  /// **'High'**
  String get newGoalConfidenceHigh;

  /// No description provided for @newGoalConfidenceMedium.
  ///
  /// In en, this message translates to:
  /// **'Medium'**
  String get newGoalConfidenceMedium;

  /// No description provided for @newGoalConfidenceLimited.
  ///
  /// In en, this message translates to:
  /// **'Limited'**
  String get newGoalConfidenceLimited;

  /// No description provided for @newGoalWarningShortNoticeTitle.
  ///
  /// In en, this message translates to:
  /// **'Short preparation window'**
  String get newGoalWarningShortNoticeTitle;

  /// No description provided for @newGoalWarningShortNoticeBody.
  ///
  /// In en, this message translates to:
  /// **'Your race is within 4 weeks. The plan will prioritize a safer build and taper.'**
  String get newGoalWarningShortNoticeBody;

  /// No description provided for @newGoalWarningRaceWeekTitle.
  ///
  /// In en, this message translates to:
  /// **'Race week plan'**
  String get newGoalWarningRaceWeekTitle;

  /// No description provided for @newGoalWarningRaceWeekBody.
  ///
  /// In en, this message translates to:
  /// **'With less than one week, this update emphasizes recovery, a short activation, and race-day guidance.'**
  String get newGoalWarningRaceWeekBody;

  /// No description provided for @newGoalWarningReadinessGapTitle.
  ///
  /// In en, this message translates to:
  /// **'Readiness gap'**
  String get newGoalWarningReadinessGapTitle;

  /// No description provided for @newGoalWarningReadinessGapBody.
  ///
  /// In en, this message translates to:
  /// **'The plan keeps a conservative progression while your recent training catches up to this goal.'**
  String get newGoalWarningReadinessGapBody;

  /// No description provided for @newGoalWarningLimitedEvidenceTitle.
  ///
  /// In en, this message translates to:
  /// **'Limited evidence'**
  String get newGoalWarningLimitedEvidenceTitle;

  /// No description provided for @newGoalWarningLimitedEvidenceBody.
  ///
  /// In en, this message translates to:
  /// **'The estimated range is intentionally broader until more hard-effort data is available.'**
  String get newGoalWarningLimitedEvidenceBody;

  /// No description provided for @newGoalWarningNoFixedDateTitle.
  ///
  /// In en, this message translates to:
  /// **'Flexible timeline'**
  String get newGoalWarningNoFixedDateTitle;

  /// No description provided for @newGoalWarningNoFixedDateBody.
  ///
  /// In en, this message translates to:
  /// **'This plan uses a standard build and does not include a race-specific taper.'**
  String get newGoalWarningNoFixedDateBody;

  /// No description provided for @newGoalWarningUnknownTitle.
  ///
  /// In en, this message translates to:
  /// **'Timing note'**
  String get newGoalWarningUnknownTitle;

  /// No description provided for @newGoalWarningUnknownBody.
  ///
  /// In en, this message translates to:
  /// **'This plan includes a timing recommendation that could not be localized. Review the details before you apply.'**
  String get newGoalWarningUnknownBody;

  /// Preferences section header
  ///
  /// In en, this message translates to:
  /// **'Preferences'**
  String get settingsPreferencesSection;

  /// Language preference row label
  ///
  /// In en, this message translates to:
  /// **'Language'**
  String get settingsLanguage;

  /// English language option in settings
  ///
  /// In en, this message translates to:
  /// **'English'**
  String get settingsLanguageEnglish;

  /// Spanish language option in settings
  ///
  /// In en, this message translates to:
  /// **'Spanish'**
  String get settingsLanguageSpanish;

  /// Current language value
  ///
  /// In en, this message translates to:
  /// **'English'**
  String get settingsLanguageValue;

  /// Units preference row label
  ///
  /// In en, this message translates to:
  /// **'Units'**
  String get settingsUnits;

  /// Metric unit option in settings
  ///
  /// In en, this message translates to:
  /// **'Metric (km)'**
  String get settingsUnitsMetric;

  /// Imperial unit option in settings
  ///
  /// In en, this message translates to:
  /// **'Imperial (mi)'**
  String get settingsUnitsImperial;

  /// Distance units section title in settings
  ///
  /// In en, this message translates to:
  /// **'Distance'**
  String get settingsUnitsDistanceSection;

  /// Elevation units section title in settings
  ///
  /// In en, this message translates to:
  /// **'Elevation'**
  String get settingsUnitsElevationSection;

  /// Meters unit option in settings
  ///
  /// In en, this message translates to:
  /// **'Meters (m)'**
  String get settingsUnitsMeters;

  /// Feet unit option in settings
  ///
  /// In en, this message translates to:
  /// **'Feet (ft)'**
  String get settingsUnitsFeet;

  /// Current units value
  ///
  /// In en, this message translates to:
  /// **'Metric (km)'**
  String get settingsUnitsValue;

  /// Notifications preference row label
  ///
  /// In en, this message translates to:
  /// **'Notifications'**
  String get settingsNotifications;

  /// Current notifications value
  ///
  /// In en, this message translates to:
  /// **'Enabled'**
  String get settingsNotificationsValue;

  /// Connected Devices section header
  ///
  /// In en, this message translates to:
  /// **'Connected Devices'**
  String get settingsConnectedDevicesSection;

  /// Garmin Connect row label
  ///
  /// In en, this message translates to:
  /// **'Garmin Connect'**
  String get settingsGarminConnect;

  /// Connected device badge label
  ///
  /// In en, this message translates to:
  /// **'Connected'**
  String get settingsConnected;

  /// Empty state text shown when no wearable connections exist in settings integrations
  ///
  /// In en, this message translates to:
  /// **'No connected devices yet'**
  String get settingsNoConnectedDevices;

  /// Log out button label
  ///
  /// In en, this message translates to:
  /// **'Log Out'**
  String get settingsLogOut;

  /// Delete account button label
  ///
  /// In en, this message translates to:
  /// **'Delete Account'**
  String get settingsAccountDelete;

  /// Title of the account deletion confirmation dialog
  ///
  /// In en, this message translates to:
  /// **'Delete Account?'**
  String get settingsAccountDeleteConfirmTitle;

  /// Body text of the account deletion confirmation dialog
  ///
  /// In en, this message translates to:
  /// **'This will permanently delete your account and all data. This action cannot be undone.'**
  String get settingsAccountDeleteConfirmBody;

  /// Confirm button on the account deletion dialog
  ///
  /// In en, this message translates to:
  /// **'Delete'**
  String get settingsAccountDeleteConfirmCta;

  /// Cancel button on the account deletion dialog
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get settingsAccountDeleteCancel;

  /// Error message shown when account deletion fails
  ///
  /// In en, this message translates to:
  /// **'Failed to delete account. Please try again.'**
  String get settingsAccountDeleteError;

  /// Success message shown after account deletion
  ///
  /// In en, this message translates to:
  /// **'Account deleted successfully.'**
  String get settingsAccountDeleteSuccess;

  /// App version string shown at bottom of settings
  ///
  /// In en, this message translates to:
  /// **'{appName} v{version} (Build {buildNumber})'**
  String settingsVersion(String appName, String version, String buildNumber);

  /// Header title on the session detail screen
  ///
  /// In en, this message translates to:
  /// **'Workout'**
  String get sessionDetailTitle;

  /// Session type badge label
  ///
  /// In en, this message translates to:
  /// **'Speed Work'**
  String get sessionDetailSessionType;

  /// Label for total distance stat tile
  ///
  /// In en, this message translates to:
  /// **'Total Distance'**
  String get sessionDetailTotalDistanceLabel;

  /// Label for estimated duration stat tile
  ///
  /// In en, this message translates to:
  /// **'Est. Duration'**
  String get sessionDetailEstDurationLabel;

  /// Workout Structure section heading
  ///
  /// In en, this message translates to:
  /// **'Workout Structure'**
  String get sessionDetailWorkoutStructure;

  /// Warm-up phase title
  ///
  /// In en, this message translates to:
  /// **'Warm-up'**
  String get sessionDetailWarmUp;

  /// Warm-up phase zone note
  ///
  /// In en, this message translates to:
  /// **'Easy pace, Zone 2'**
  String get sessionDetailWarmUpNote;

  /// Intervals phase title
  ///
  /// In en, this message translates to:
  /// **'Intervals'**
  String get sessionDetailIntervals;

  /// Intervals phase zone note
  ///
  /// In en, this message translates to:
  /// **'Hard effort, Zone 4'**
  String get sessionDetailIntervalsNote;

  /// Strides phase title
  ///
  /// In en, this message translates to:
  /// **'Strides'**
  String get sessionDetailStrides;

  /// Cool-down phase title
  ///
  /// In en, this message translates to:
  /// **'Cool-down'**
  String get sessionDetailCoolDown;

  /// Cool-down phase duration
  ///
  /// In en, this message translates to:
  /// **'10 min'**
  String get sessionDetailCoolDownDuration;

  /// Cool-down phase zone note
  ///
  /// In en, this message translates to:
  /// **'Easy pace or walk'**
  String get sessionDetailCoolDownNote;

  /// Start Workout CTA button label
  ///
  /// In en, this message translates to:
  /// **'Start Workout'**
  String get sessionDetailStartWorkout;

  /// Heading for support session detail screen
  ///
  /// In en, this message translates to:
  /// **'Support Session'**
  String get sessionDetailSupportTitle;

  /// Label for support session type field
  ///
  /// In en, this message translates to:
  /// **'Type'**
  String get sessionDetailSupportTypeLabel;

  /// Label for support session status field
  ///
  /// In en, this message translates to:
  /// **'Status'**
  String get sessionDetailSupportStatusLabel;

  /// Header for support session metadata section
  ///
  /// In en, this message translates to:
  /// **'Session guidance'**
  String get sessionDetailSupportMetadataLabel;

  /// Header for support session notes section
  ///
  /// In en, this message translates to:
  /// **'Notes'**
  String get sessionDetailSupportNotesLabel;

  /// Support session status label
  ///
  /// In en, this message translates to:
  /// **'Planned'**
  String get supportSessionStatusPlanned;

  /// Support session status label
  ///
  /// In en, this message translates to:
  /// **'Completed'**
  String get supportSessionStatusCompleted;

  /// Support session status label
  ///
  /// In en, this message translates to:
  /// **'Skipped'**
  String get supportSessionStatusSkipped;

  /// Label for target pace range on session detail
  ///
  /// In en, this message translates to:
  /// **'Target pace range'**
  String get sessionDetailTargetRangeLabel;

  /// Label for effort cue text
  ///
  /// In en, this message translates to:
  /// **'Effort cue'**
  String get sessionDetailEffortCueLabel;

  /// Formatted minimum pace bound
  ///
  /// In en, this message translates to:
  /// **'At least {value} {unit}'**
  String sessionDetailTargetAtLeastValue(String value, String unit);

  /// Formatted maximum pace bound
  ///
  /// In en, this message translates to:
  /// **'At most {value} {unit}'**
  String sessionDetailTargetAtMostValue(String value, String unit);

  /// No description provided for @sessionDetailTargetGuidanceNote.
  ///
  /// In en, this message translates to:
  /// **'These pace targets are guidance before the run starts. Live pace feedback and alerts appear once your run is active.'**
  String get sessionDetailTargetGuidanceNote;

  /// Easy run warm-up duration
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String sessionPhaseEasyRunWarmDuration(int minutes);

  /// Easy run warm-up note
  ///
  /// In en, this message translates to:
  /// **'Brisk walk + light dynamic leg swings'**
  String get sessionPhaseEasyRunWarmNote;

  /// Easy run main phase duration
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String sessionPhaseEasyRunMainDuration(int minutes);

  /// Easy run main phase note
  ///
  /// In en, this message translates to:
  /// **'Conversational pace · Zone 2 · keep it relaxed'**
  String get sessionPhaseEasyRunMainNote;

  /// Easy run cool-down duration
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String sessionPhaseEasyRunCoolDuration(int minutes);

  /// Easy run cool-down note
  ///
  /// In en, this message translates to:
  /// **'Walk it out · light static stretches'**
  String get sessionPhaseEasyRunCoolNote;

  /// Intervals warm-up duration
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String sessionPhaseIntervalsWarmDuration(int minutes);

  /// Intervals warm-up note
  ///
  /// In en, this message translates to:
  /// **'Easy jog · strides at the end to prime the legs'**
  String get sessionPhaseIntervalsWarmNote;

  /// Intervals main phase duration
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String sessionPhaseIntervalsMainDuration(int minutes);

  /// Intervals main phase note
  ///
  /// In en, this message translates to:
  /// **'{reps} × {repDistance} at hard effort · RPE 8–9'**
  String sessionPhaseIntervalsMainNote(int reps, String repDistance);

  /// Intervals main phase recovery note
  ///
  /// In en, this message translates to:
  /// **'{recoverySeconds} s easy jog recovery between each rep'**
  String sessionPhaseIntervalsMainRecovery(int recoverySeconds);

  /// Strides phase duration
  ///
  /// In en, this message translates to:
  /// **'{reps} × {seconds} s'**
  String sessionPhaseStridesDuration(int reps, int seconds);

  /// Strides phase note
  ///
  /// In en, this message translates to:
  /// **'Fast but relaxed · smooth form, not a sprint'**
  String get sessionPhaseStridesNote;

  /// Strides phase recovery note
  ///
  /// In en, this message translates to:
  /// **'{recoverySeconds} s easy walk or jog between strides'**
  String sessionPhaseStridesRecovery(int recoverySeconds);

  /// Intervals cool-down duration
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String sessionPhaseIntervalsCoolDuration(int minutes);

  /// Intervals cool-down note
  ///
  /// In en, this message translates to:
  /// **'Easy jog → walk · full-body stretch'**
  String get sessionPhaseIntervalsCoolNote;

  /// Long run warm-up duration
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String sessionPhaseLongRunWarmDuration(int minutes);

  /// Long run warm-up note
  ///
  /// In en, this message translates to:
  /// **'Very easy jog · ease into the effort'**
  String get sessionPhaseLongRunWarmNote;

  /// Long run main phase duration
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String sessionPhaseLongRunMainDuration(int minutes);

  /// Long run main phase note
  ///
  /// In en, this message translates to:
  /// **'Steady easy effort · Zone 2 · stay comfortable throughout'**
  String get sessionPhaseLongRunMainNote;

  /// Long run cool-down duration
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String sessionPhaseLongRunCoolDuration(int minutes);

  /// Long run cool-down note
  ///
  /// In en, this message translates to:
  /// **'Walk to finish · thorough stretch · refuel'**
  String get sessionPhaseLongRunCoolNote;

  /// Recovery run warm-up duration
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String sessionPhaseRecoveryRunWarmDuration(int minutes);

  /// Recovery run warm-up note
  ///
  /// In en, this message translates to:
  /// **'Gentle walk to get moving'**
  String get sessionPhaseRecoveryRunWarmNote;

  /// Recovery run main phase duration
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String sessionPhaseRecoveryRunMainDuration(int minutes);

  /// Recovery run main phase note
  ///
  /// In en, this message translates to:
  /// **'Very easy conversational pace · no watch pressure'**
  String get sessionPhaseRecoveryRunMainNote;

  /// Recovery run cool-down duration
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String sessionPhaseRecoveryRunCoolDuration(int minutes);

  /// Recovery run cool-down note
  ///
  /// In en, this message translates to:
  /// **'Walk · foam roll if available'**
  String get sessionPhaseRecoveryRunCoolNote;

  /// Tempo run warm-up duration
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String sessionPhaseTempoRunWarmDuration(int minutes);

  /// Tempo run warm-up note
  ///
  /// In en, this message translates to:
  /// **'Easy jog · build pace gradually'**
  String get sessionPhaseTempoRunWarmNote;

  /// Tempo run main phase duration
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String sessionPhaseTempoRunMainDuration(int minutes);

  /// Tempo run main phase note
  ///
  /// In en, this message translates to:
  /// **'Comfortably hard effort · Zone 3–4'**
  String get sessionPhaseTempoRunMainNote;

  /// Tempo run cool-down duration
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String sessionPhaseTempoRunCoolDuration(int minutes);

  /// Tempo run cool-down note
  ///
  /// In en, this message translates to:
  /// **'Easy jog → walk · stretch thoroughly'**
  String get sessionPhaseTempoRunCoolNote;

  /// Log session screen title
  ///
  /// In en, this message translates to:
  /// **'Log Session'**
  String get logSessionTitle;

  /// Label above planned session name on log session screen
  ///
  /// In en, this message translates to:
  /// **'Planned Session'**
  String get logSessionPlannedSession;

  /// Demo planned session name on log session screen
  ///
  /// In en, this message translates to:
  /// **'Morning Intervals'**
  String get logSessionSessionName;

  /// Duration metric card label
  ///
  /// In en, this message translates to:
  /// **'DURATION'**
  String get logSessionDurationLabel;

  /// Duration metric card subtitle
  ///
  /// In en, this message translates to:
  /// **'Active time'**
  String get logSessionActiveTime;

  /// Distance metric card label
  ///
  /// In en, this message translates to:
  /// **'DISTANCE'**
  String get logSessionDistanceLabel;

  /// Minutes unit label
  ///
  /// In en, this message translates to:
  /// **'min'**
  String get logSessionMinUnit;

  /// Kilometers unit label
  ///
  /// In en, this message translates to:
  /// **'km'**
  String get logSessionKmUnit;

  /// Pace subtitle on distance metric card
  ///
  /// In en, this message translates to:
  /// **'7:31 / km pace'**
  String get logSessionPaceValue;

  /// Average pace subtitle on distance metric card after a completed GPS run
  ///
  /// In en, this message translates to:
  /// **'{pace} / {unit} pace'**
  String logSessionAveragePaceSubtitle(String pace, String unit);

  /// Section heading for perceived effort selection
  ///
  /// In en, this message translates to:
  /// **'How did it feel?'**
  String get logSessionHowDidItFeel;

  /// Perceived effort option: easy
  ///
  /// In en, this message translates to:
  /// **'Easy'**
  String get logSessionEasy;

  /// Perceived effort option: moderate
  ///
  /// In en, this message translates to:
  /// **'Moderate'**
  String get logSessionModerate;

  /// Perceived effort option: hard
  ///
  /// In en, this message translates to:
  /// **'Hard'**
  String get logSessionHard;

  /// Perceived effort option: very hard
  ///
  /// In en, this message translates to:
  /// **'Very Hard'**
  String get logSessionVeryHard;

  /// Section heading for post-run body signal selection
  ///
  /// In en, this message translates to:
  /// **'Body check'**
  String get logSessionBodyCheck;

  /// Notes section heading
  ///
  /// In en, this message translates to:
  /// **'Notes'**
  String get logSessionNotes;

  /// Optional label next to Notes heading
  ///
  /// In en, this message translates to:
  /// **'(Optional)'**
  String get logSessionOptional;

  /// Placeholder text in the notes text area
  ///
  /// In en, this message translates to:
  /// **'How did the run go?'**
  String get logSessionNotesHint;

  /// Save session CTA button label
  ///
  /// In en, this message translates to:
  /// **'Save Session'**
  String get logSessionSaveButton;

  /// Header title on the active run tracking screen
  ///
  /// In en, this message translates to:
  /// **'Active Run'**
  String get activeRunTitle;

  /// Status pill indicating the active run screen is using mock tracking data
  ///
  /// In en, this message translates to:
  /// **'Demo tracking'**
  String get activeRunDemoTracking;

  /// Current pace metric label on the active run screen
  ///
  /// In en, this message translates to:
  /// **'CURRENT PACE'**
  String get activeRunCurrentPace;

  /// Stable live pace label on the active run screen
  ///
  /// In en, this message translates to:
  /// **'GUIDANCE PACE'**
  String get activeRunGuidancePace;

  /// Compact target label in the collapsed active run Android notification
  ///
  /// In en, this message translates to:
  /// **'Target'**
  String get activeRunNotificationTargetShort;

  /// Compact distance label in the collapsed active run Android notification
  ///
  /// In en, this message translates to:
  /// **'Dist'**
  String get activeRunNotificationDistanceShort;

  /// Compact pace label in the collapsed active run Android notification
  ///
  /// In en, this message translates to:
  /// **'Pace'**
  String get activeRunNotificationPaceShort;

  /// Elapsed time metric label on the active run screen
  ///
  /// In en, this message translates to:
  /// **'ELAPSED'**
  String get activeRunElapsed;

  /// Unit label for elapsed time metric
  ///
  /// In en, this message translates to:
  /// **'time'**
  String get activeRunTimeUnit;

  /// Distance metric label on the active run screen
  ///
  /// In en, this message translates to:
  /// **'DISTANCE'**
  String get activeRunDistance;

  /// Title label for distance in live activity
  ///
  /// In en, this message translates to:
  /// **'Distance'**
  String get activeRunDistanceTitle;

  /// Short title label for current pace in live activity
  ///
  /// In en, this message translates to:
  /// **'Pace'**
  String get activeRunCurrentPaceShort;

  /// Average pace metric label on the active run screen
  ///
  /// In en, this message translates to:
  /// **'AVG PACE'**
  String get activeRunAveragePace;

  /// Target metric label on the active run screen
  ///
  /// In en, this message translates to:
  /// **'TARGET'**
  String get activeRunTarget;

  /// Pause CTA on the active run screen
  ///
  /// In en, this message translates to:
  /// **'Pause'**
  String get activeRunPause;

  /// Button to resume the run after GPS was lost
  ///
  /// In en, this message translates to:
  /// **'Resume'**
  String get activeRunResume;

  /// Finish CTA on the active run screen
  ///
  /// In en, this message translates to:
  /// **'Finish'**
  String get activeRunFinish;

  /// Planned active run summary with duration and distance
  ///
  /// In en, this message translates to:
  /// **'{plannedDuration} · {plannedDistance}'**
  String activeRunPlannedSummary(
    String plannedDuration,
    String plannedDistance,
  );

  /// Planned active run summary with duration only
  ///
  /// In en, this message translates to:
  /// **'{plannedDuration}'**
  String activeRunPlannedDuration(String plannedDuration);

  /// Planned active run summary with distance only
  ///
  /// In en, this message translates to:
  /// **'{plannedDistance}'**
  String activeRunPlannedDistance(String plannedDistance);

  /// Fallback planned active run summary when no planned values exist
  ///
  /// In en, this message translates to:
  /// **'Guided run'**
  String get activeRunPlannedFallback;

  /// Active run guidance for easy runs
  ///
  /// In en, this message translates to:
  /// **'Keep it conversational and relaxed.'**
  String get activeRunGuidanceEasy;

  /// Active run guidance for long runs
  ///
  /// In en, this message translates to:
  /// **'Settle into a steady rhythm and protect the finish.'**
  String get activeRunGuidanceLong;

  /// Active run guidance for progression runs
  ///
  /// In en, this message translates to:
  /// **'Start controlled, then build effort one phase at a time.'**
  String get activeRunGuidanceProgression;

  /// Active run guidance for interval runs
  ///
  /// In en, this message translates to:
  /// **'Run the fast blocks with intent, then recover fully.'**
  String get activeRunGuidanceIntervals;

  /// Active run guidance for hill repeat runs
  ///
  /// In en, this message translates to:
  /// **'Drive the climb, recover on the way back down.'**
  String get activeRunGuidanceHills;

  /// Active run guidance for fartlek runs
  ///
  /// In en, this message translates to:
  /// **'Use surges when ready, then return to easy running.'**
  String get activeRunGuidanceFartlek;

  /// Active run guidance for tempo runs
  ///
  /// In en, this message translates to:
  /// **'Hold a strong pace you can control.'**
  String get activeRunGuidanceTempo;

  /// Active run guidance for threshold runs
  ///
  /// In en, this message translates to:
  /// **'Stay firm but smooth. Do not sprint.'**
  String get activeRunGuidanceThreshold;

  /// Active run guidance for race pace runs
  ///
  /// In en, this message translates to:
  /// **'Lock into goal pace and keep the effort even.'**
  String get activeRunGuidanceRacePace;

  /// Active run guidance for recovery runs
  ///
  /// In en, this message translates to:
  /// **'Keep this easy enough to feel better afterward.'**
  String get activeRunGuidanceRecovery;

  /// Active run status when user is going too fast
  ///
  /// In en, this message translates to:
  /// **'Ease off'**
  String get activeRunEaseOff;

  /// Active run status when user is going too fast in an easy/long run
  ///
  /// In en, this message translates to:
  /// **'Ease off now'**
  String get activeRunEaseOffFirm;

  /// Active run status when user is going too slow
  ///
  /// In en, this message translates to:
  /// **'Pick it up'**
  String get activeRunPickUp;

  /// Active run status when user is on target
  ///
  /// In en, this message translates to:
  /// **'On target'**
  String get activeRunOnTarget;

  /// Active run message while waiting for enough GPS data to show stable pace guidance
  ///
  /// In en, this message translates to:
  /// **'Settling pace signal'**
  String get activeRunPaceSettling;

  /// Target pace range label on the active run screen
  ///
  /// In en, this message translates to:
  /// **'Target {range}'**
  String activeRunTargetRange(String range);

  /// Active run status for work blocks
  ///
  /// In en, this message translates to:
  /// **'Push'**
  String get activeRunPush;

  /// Active run status for recovery blocks
  ///
  /// In en, this message translates to:
  /// **'Recover'**
  String get activeRunRecover;

  /// Active run status or block label for a fartlek surge
  ///
  /// In en, this message translates to:
  /// **'Surge'**
  String get activeRunSurge;

  /// Easy block label on active run screen
  ///
  /// In en, this message translates to:
  /// **'Easy'**
  String get activeRunEasyBlock;

  /// Fast target label on active run screen
  ///
  /// In en, this message translates to:
  /// **'Fast'**
  String get activeRunTargetFast;

  /// Climb target label on active run screen
  ///
  /// In en, this message translates to:
  /// **'Climb'**
  String get activeRunTargetClimb;

  /// Tempo target label on active run screen
  ///
  /// In en, this message translates to:
  /// **'Tempo'**
  String get activeRunTargetTempo;

  /// Threshold target label on active run screen
  ///
  /// In en, this message translates to:
  /// **'Threshold'**
  String get activeRunTargetThreshold;

  /// Race pace target label on active run screen
  ///
  /// In en, this message translates to:
  /// **'Race pace'**
  String get activeRunTargetRace;

  /// Easy target label on active run screen
  ///
  /// In en, this message translates to:
  /// **'Easy'**
  String get activeRunTargetEasy;

  /// Steady target label on active run screen
  ///
  /// In en, this message translates to:
  /// **'Steady'**
  String get activeRunTargetSteady;

  /// Build target label on active run screen
  ///
  /// In en, this message translates to:
  /// **'Build'**
  String get activeRunTargetBuild;

  /// Surges target label on active run screen
  ///
  /// In en, this message translates to:
  /// **'Surges'**
  String get activeRunTargetSurges;

  /// Unit label for pace-based active run target
  ///
  /// In en, this message translates to:
  /// **'pace'**
  String get activeRunTargetPaceUnit;

  /// Unit label for effort-based active run target
  ///
  /// In en, this message translates to:
  /// **'effort'**
  String get activeRunTargetEffortUnit;

  /// Focus panel title for hill repeat active run
  ///
  /// In en, this message translates to:
  /// **'Hill repeat focus'**
  String get activeRunHillFocusTitle;

  /// Focus panel title for interval active run
  ///
  /// In en, this message translates to:
  /// **'Interval focus'**
  String get activeRunIntervalFocusTitle;

  /// Current block label on active run focus panel
  ///
  /// In en, this message translates to:
  /// **'Current block'**
  String get activeRunCurrentBlock;

  /// Climb block label on active run screen
  ///
  /// In en, this message translates to:
  /// **'Climb'**
  String get activeRunClimb;

  /// Fast repetition block label on active run screen
  ///
  /// In en, this message translates to:
  /// **'Fast rep'**
  String get activeRunFastRep;

  /// Stride block label on active run screen
  ///
  /// In en, this message translates to:
  /// **'Stride'**
  String get activeRunStride;

  /// Recovery block label on active run screen
  ///
  /// In en, this message translates to:
  /// **'Recovery'**
  String get activeRunRecovery;

  /// Repetition counter label on active run screen
  ///
  /// In en, this message translates to:
  /// **'Rep'**
  String get activeRunRep;

  /// Remaining time in the current active run block
  ///
  /// In en, this message translates to:
  /// **'{remaining} remaining'**
  String activeRunBlockRemaining(String remaining);

  /// Next active run block preview
  ///
  /// In en, this message translates to:
  /// **'Next: {block}'**
  String activeRunNextBlock(String block);

  /// Column header label for the upcoming block in the lock-screen live activity
  ///
  /// In en, this message translates to:
  /// **'UP NEXT'**
  String get activeRunUpNext;

  /// Focus panel title for progression active run
  ///
  /// In en, this message translates to:
  /// **'Progression phases'**
  String get activeRunProgressionFocusTitle;

  /// Steady phase label on active run screen
  ///
  /// In en, this message translates to:
  /// **'Steady'**
  String get activeRunSteadyBlock;

  /// Strong phase label on active run screen
  ///
  /// In en, this message translates to:
  /// **'Strong'**
  String get activeRunStrongBlock;

  /// Focus panel title for pace-controlled active runs
  ///
  /// In en, this message translates to:
  /// **'Pace control'**
  String get activeRunPaceFocusTitle;

  /// Control label on active run focus panel
  ///
  /// In en, this message translates to:
  /// **'Control'**
  String get activeRunControl;

  /// Footer guidance for pace-controlled active runs
  ///
  /// In en, this message translates to:
  /// **'Stay smooth inside the target band.'**
  String get activeRunPaceFocusFooter;

  /// Focus panel title for long run active screen
  ///
  /// In en, this message translates to:
  /// **'Long run focus'**
  String get activeRunLongFocusTitle;

  /// Focus label on active run screen
  ///
  /// In en, this message translates to:
  /// **'Focus'**
  String get activeRunFocus;

  /// Reminder label on active run screen
  ///
  /// In en, this message translates to:
  /// **'Reminder'**
  String get activeRunReminder;

  /// Fuel reminder value on active run screen
  ///
  /// In en, this message translates to:
  /// **'Fuel'**
  String get activeRunFuel;

  /// Footer guidance for long run active screen
  ///
  /// In en, this message translates to:
  /// **'Sip water and check effort before the next mile.'**
  String get activeRunLongFocusFooter;

  /// Focus panel title for recovery run active screen
  ///
  /// In en, this message translates to:
  /// **'Recovery focus'**
  String get activeRunRecoveryFocusTitle;

  /// Focus panel title for easy run active screen
  ///
  /// In en, this message translates to:
  /// **'Easy run focus'**
  String get activeRunEasyFocusTitle;

  /// Relaxed control value on active run screen
  ///
  /// In en, this message translates to:
  /// **'Relaxed'**
  String get activeRunRelaxed;

  /// Footer guidance for recovery run active screen
  ///
  /// In en, this message translates to:
  /// **'The goal is fresh legs, not a faster split.'**
  String get activeRunRecoveryFocusFooter;

  /// Footer guidance for easy run active screen
  ///
  /// In en, this message translates to:
  /// **'You should be able to speak in full sentences.'**
  String get activeRunEasyFocusFooter;

  /// Focus panel title for fartlek active run
  ///
  /// In en, this message translates to:
  /// **'Fartlek control'**
  String get activeRunFartlekFocusTitle;

  /// CTA to end a fartlek surge
  ///
  /// In en, this message translates to:
  /// **'End surge'**
  String get activeRunEndSurge;

  /// CTA to start a fartlek surge
  ///
  /// In en, this message translates to:
  /// **'Start surge'**
  String get activeRunStartSurge;

  /// Header title on the pre-run check screen
  ///
  /// In en, this message translates to:
  /// **'Pre-run Check'**
  String get preRunTitle;

  /// Large heading on the pre-run check screen
  ///
  /// In en, this message translates to:
  /// **'How are you feeling?'**
  String get preRunHeading;

  /// Subtitle below heading on the pre-run check screen
  ///
  /// In en, this message translates to:
  /// **'Quick check to make sure today\'s interval session is still the right move.'**
  String get preRunSubtitle;

  /// Question label for legs feeling section
  ///
  /// In en, this message translates to:
  /// **'How do your legs feel today?'**
  String get preRunLegsQuestion;

  /// Legs feeling option: fresh
  ///
  /// In en, this message translates to:
  /// **'Fresh'**
  String get preRunFresh;

  /// Legs feeling option: normal
  ///
  /// In en, this message translates to:
  /// **'Normal'**
  String get preRunNormal;

  /// Legs feeling option: heavy
  ///
  /// In en, this message translates to:
  /// **'Heavy'**
  String get preRunHeavy;

  /// Question label for pain level section
  ///
  /// In en, this message translates to:
  /// **'Any pain right now?'**
  String get preRunPainQuestion;

  /// Pain level option: none
  ///
  /// In en, this message translates to:
  /// **'None'**
  String get preRunNone;

  /// Pain level option: mild discomfort
  ///
  /// In en, this message translates to:
  /// **'Mild discomfort'**
  String get preRunMildDiscomfort;

  /// Pain level option: moderate pain
  ///
  /// In en, this message translates to:
  /// **'Moderate pain'**
  String get preRunModeratePain;

  /// Pain level option: sharp pain
  ///
  /// In en, this message translates to:
  /// **'Sharp pain'**
  String get preRunSharpPain;

  /// Question label for sleep quality section
  ///
  /// In en, this message translates to:
  /// **'How was your sleep?'**
  String get preRunSleepQuestion;

  /// Sleep quality option: great
  ///
  /// In en, this message translates to:
  /// **'Great'**
  String get preRunGreat;

  /// Sleep quality option: okay
  ///
  /// In en, this message translates to:
  /// **'Okay'**
  String get preRunOkay;

  /// Sleep quality option: poor
  ///
  /// In en, this message translates to:
  /// **'Poor'**
  String get preRunPoor;

  /// Question label for readiness section
  ///
  /// In en, this message translates to:
  /// **'Are you ready for this session?'**
  String get preRunReadinessQuestion;

  /// Readiness option: let's go
  ///
  /// In en, this message translates to:
  /// **'Let\'s go'**
  String get preRunLetsGo;

  /// Readiness option: not fully ready
  ///
  /// In en, this message translates to:
  /// **'Not fully ready'**
  String get preRunNotFullyReady;

  /// Continue CTA button on pre-run check screen
  ///
  /// In en, this message translates to:
  /// **'Continue'**
  String get preRunContinue;

  /// Section title for workout preview on pre-run screen
  ///
  /// In en, this message translates to:
  /// **'Today\'s Workout'**
  String get preRunWorkoutPreviewTitle;

  /// Warm-up block in pre-run workout preview
  ///
  /// In en, this message translates to:
  /// **'Warm-up {duration}'**
  String preRunWorkoutPreviewWarmUp(String duration);

  /// Strides block in pre-run workout preview
  ///
  /// In en, this message translates to:
  /// **'{reps} × {seconds}s strides · {recoverySeconds}s recovery'**
  String preRunWorkoutPreviewStrides(
    int reps,
    int seconds,
    int recoverySeconds,
  );

  /// Main work block in pre-run workout preview
  ///
  /// In en, this message translates to:
  /// **'Main {duration}'**
  String preRunWorkoutPreviewMain(String duration);

  /// Cool-down block in pre-run workout preview
  ///
  /// In en, this message translates to:
  /// **'Cool-down {duration}'**
  String preRunWorkoutPreviewCoolDown(String duration);

  /// Repeated work and recovery block in pre-run workout preview
  ///
  /// In en, this message translates to:
  /// **'{reps} × {work} work · {recovery} recovery'**
  String preRunWorkoutPreviewRepeat(int reps, String work, String recovery);

  /// Duration in minutes in pre-run workout preview
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String preRunWorkoutPreviewDurationMinutes(int minutes);

  /// Duration in seconds in pre-run workout preview
  ///
  /// In en, this message translates to:
  /// **'{seconds} s'**
  String preRunWorkoutPreviewDurationSeconds(int seconds);

  /// Distance in meters in pre-run workout preview
  ///
  /// In en, this message translates to:
  /// **'{meters} m'**
  String preRunWorkoutPreviewDistanceMeters(int meters);

  /// Fallback label when a workout preview block has no duration or distance target
  ///
  /// In en, this message translates to:
  /// **'open'**
  String get preRunWorkoutPreviewOpenDuration;

  /// Section title for the coached workout prescription
  ///
  /// In en, this message translates to:
  /// **'Today\'s Prescription'**
  String get workoutGuidanceTodaysPrescription;

  /// Section title for simplified effort guidance
  ///
  /// In en, this message translates to:
  /// **'Effort Guide'**
  String get workoutGuidancePaceEffort;

  /// Section title for coached workout notes
  ///
  /// In en, this message translates to:
  /// **'Coach Notes'**
  String get workoutGuidanceCoachCues;

  /// Label for the short coach focus note
  ///
  /// In en, this message translates to:
  /// **'Focus'**
  String get workoutGuidanceFocus;

  /// Short focus hint for easy run sessions
  ///
  /// In en, this message translates to:
  /// **'Keep it conversational and smooth.'**
  String get workoutGuidanceFocusEasyRun;

  /// Short focus hint for recovery run sessions
  ///
  /// In en, this message translates to:
  /// **'Very easy, fresh, and controlled.'**
  String get workoutGuidanceFocusRecoveryRun;

  /// Short focus hint for long run sessions
  ///
  /// In en, this message translates to:
  /// **'Build duration steadily and stay patient all the way.'**
  String get workoutGuidanceFocusLongRun;

  /// Short focus hint for progression run sessions
  ///
  /// In en, this message translates to:
  /// **'Start easy and nudge the effort up by block.'**
  String get workoutGuidanceFocusProgressionRun;

  /// Short focus hint for interval sessions
  ///
  /// In en, this message translates to:
  /// **'Run the hard reps hard, then recover deliberately.'**
  String get workoutGuidanceFocusIntervals;

  /// Short focus hint for hill repeat sessions
  ///
  /// In en, this message translates to:
  /// **'Drive hard uphill, then reset on the way down.'**
  String get workoutGuidanceFocusHillRepeats;

  /// Short focus hint for fartlek sessions
  ///
  /// In en, this message translates to:
  /// **'Surge with purpose, then return smooth.'**
  String get workoutGuidanceFocusFartlek;

  /// Short focus hint for tempo run sessions
  ///
  /// In en, this message translates to:
  /// **'Protect tempo control; hold steady effort.'**
  String get workoutGuidanceFocusTempoRun;

  /// Short focus hint for threshold run sessions
  ///
  /// In en, this message translates to:
  /// **'Stay strong but repeatable through each rep.'**
  String get workoutGuidanceFocusThresholdRun;

  /// Short focus hint for race-pace sessions
  ///
  /// In en, this message translates to:
  /// **'Keep rhythm, keep form, and stay in control.'**
  String get workoutGuidanceFocusRacePaceRun;

  /// Short focus hint for race day sessions
  ///
  /// In en, this message translates to:
  /// **'Trust your plan and execute calmly.'**
  String get workoutGuidanceFocusRaceDay;

  /// Short focus hint for rest day sessions
  ///
  /// In en, this message translates to:
  /// **'No run today: recover, hydrate, and move easy.'**
  String get workoutGuidanceFocusRestDay;

  /// Short focus hint for cross-training sessions
  ///
  /// In en, this message translates to:
  /// **'Keep effort controlled and movement crisp.'**
  String get workoutGuidanceFocusCrossTraining;

  /// Label for workout rationale
  ///
  /// In en, this message translates to:
  /// **'Why it matters'**
  String get workoutGuidanceWhyItMatters;

  /// Label for a workout driven by distance instead of planned duration
  ///
  /// In en, this message translates to:
  /// **'Distance-based'**
  String get workoutGuidanceDistanceBased;

  /// Estimated duration range in minutes
  ///
  /// In en, this message translates to:
  /// **'{minMinutes}-{maxMinutes} min'**
  String workoutGuidanceEstimatedDurationRange(int minMinutes, int maxMinutes);

  /// Distance-based label with estimated duration range
  ///
  /// In en, this message translates to:
  /// **'{distanceBased} · est. {durationRange}'**
  String workoutGuidanceDistanceBasedWithEstimate(
    String distanceBased,
    String durationRange,
  );

  /// Recovery effort label
  ///
  /// In en, this message translates to:
  /// **'Recovery / Zone 1 feel'**
  String get workoutGuidanceZoneRecovery;

  /// Easy effort label
  ///
  /// In en, this message translates to:
  /// **'Easy / Zone 2 feel'**
  String get workoutGuidanceZoneEasy;

  /// Long run effort label
  ///
  /// In en, this message translates to:
  /// **'Long run / Zone 2 feel'**
  String get workoutGuidanceZoneLongRun;

  /// Steady effort label
  ///
  /// In en, this message translates to:
  /// **'Steady / Zone 2-3 feel'**
  String get workoutGuidanceZoneSteady;

  /// Tempo effort label
  ///
  /// In en, this message translates to:
  /// **'Tempo / Zone 3-4 feel'**
  String get workoutGuidanceZoneTempo;

  /// Threshold effort label
  ///
  /// In en, this message translates to:
  /// **'Threshold / Zone 4 feel'**
  String get workoutGuidanceZoneThreshold;

  /// Race pace effort label
  ///
  /// In en, this message translates to:
  /// **'Race pace / race feel'**
  String get workoutGuidanceZoneRacePace;

  /// Interval effort label
  ///
  /// In en, this message translates to:
  /// **'Fast / Zone 5 feel'**
  String get workoutGuidanceZoneInterval;

  /// Firm progression block label
  ///
  /// In en, this message translates to:
  /// **'Firm'**
  String get workoutGuidanceFirm;

  /// Recovery cue
  ///
  /// In en, this message translates to:
  /// **'Gentle'**
  String get workoutGuidanceCueGentle;

  /// Easy aerobic cue
  ///
  /// In en, this message translates to:
  /// **'Conversational'**
  String get workoutGuidanceCueConversational;

  /// Steady effort cue
  ///
  /// In en, this message translates to:
  /// **'Controlled'**
  String get workoutGuidanceCueControlled;

  /// Quality effort cue
  ///
  /// In en, this message translates to:
  /// **'Strong but composed'**
  String get workoutGuidanceCueComposed;

  /// Fast repetition cue
  ///
  /// In en, this message translates to:
  /// **'Fast, not frantic'**
  String get workoutGuidanceCueFast;

  /// Beginner-friendly phase headline for easy running
  ///
  /// In en, this message translates to:
  /// **'Easy jog'**
  String get workoutGuidancePhaseEasyJog;

  /// Beginner-friendly phase headline for long run effort
  ///
  /// In en, this message translates to:
  /// **'Easy long run'**
  String get workoutGuidancePhaseEasyLongRun;

  /// Beginner-friendly phase headline for steady effort
  ///
  /// In en, this message translates to:
  /// **'Steady running'**
  String get workoutGuidancePhaseSteadyRun;

  /// Beginner-friendly phase headline for tempo effort
  ///
  /// In en, this message translates to:
  /// **'Controlled strong running'**
  String get workoutGuidancePhaseTempoRun;

  /// Beginner-friendly phase headline for threshold effort
  ///
  /// In en, this message translates to:
  /// **'Hard but repeatable'**
  String get workoutGuidancePhaseThresholdRun;

  /// Beginner-friendly phase headline for race-pace effort
  ///
  /// In en, this message translates to:
  /// **'Race rhythm'**
  String get workoutGuidancePhaseRaceRhythm;

  /// Beginner-friendly phase headline for fast reps or strides
  ///
  /// In en, this message translates to:
  /// **'Fast but relaxed'**
  String get workoutGuidancePhaseFastRelaxed;

  /// Beginner-friendly phase headline for recovery running
  ///
  /// In en, this message translates to:
  /// **'Very easy jog'**
  String get workoutGuidancePhaseRecovery;

  /// Beginner-friendly phase headline for fartlek repeats
  ///
  /// In en, this message translates to:
  /// **'Smooth surges'**
  String get workoutGuidancePhaseSmoothSurges;

  /// Beginner-friendly phase headline for interval repeats
  ///
  /// In en, this message translates to:
  /// **'Controlled reps'**
  String get workoutGuidancePhaseControlledReps;

  /// Beginner-friendly phase headline for hill repeats
  ///
  /// In en, this message translates to:
  /// **'Strong uphill repeats'**
  String get workoutGuidancePhaseStrongUphill;

  /// Effort guide label for easy effort
  ///
  /// In en, this message translates to:
  /// **'Easy'**
  String get workoutGuidanceEffortEasy;

  /// Effort guide label for long run effort
  ///
  /// In en, this message translates to:
  /// **'Long run'**
  String get workoutGuidanceEffortLongRun;

  /// Effort guide label for steady effort
  ///
  /// In en, this message translates to:
  /// **'Steady surge'**
  String get workoutGuidanceEffortSteady;

  /// Effort guide label for tempo effort
  ///
  /// In en, this message translates to:
  /// **'Tempo'**
  String get workoutGuidanceEffortTempo;

  /// Effort guide label for threshold effort
  ///
  /// In en, this message translates to:
  /// **'Threshold'**
  String get workoutGuidanceEffortThreshold;

  /// Effort guide label for race pace effort
  ///
  /// In en, this message translates to:
  /// **'Race pace'**
  String get workoutGuidanceEffortRacePace;

  /// Effort guide label for fast effort
  ///
  /// In en, this message translates to:
  /// **'Fast'**
  String get workoutGuidanceEffortFast;

  /// Effort guide label for recovery effort
  ///
  /// In en, this message translates to:
  /// **'Recovery'**
  String get workoutGuidanceEffortRecovery;

  /// Beginner-friendly cue for easy effort
  ///
  /// In en, this message translates to:
  /// **'You should be able to talk normally'**
  String get workoutGuidanceBeginnerCueEasy;

  /// Beginner-friendly cue for long run effort
  ///
  /// In en, this message translates to:
  /// **'Comfortable and patient from start to finish'**
  String get workoutGuidanceBeginnerCueLongRun;

  /// Beginner-friendly cue for steady effort
  ///
  /// In en, this message translates to:
  /// **'Controlled, quick legs, not racing'**
  String get workoutGuidanceBeginnerCueSteady;

  /// Beginner-friendly cue for tempo effort
  ///
  /// In en, this message translates to:
  /// **'Strong but controlled'**
  String get workoutGuidanceBeginnerCueTempo;

  /// Beginner-friendly cue for threshold effort
  ///
  /// In en, this message translates to:
  /// **'Hard, focused, and still repeatable'**
  String get workoutGuidanceBeginnerCueThreshold;

  /// Beginner-friendly cue for race pace effort
  ///
  /// In en, this message translates to:
  /// **'Settle into goal-race rhythm'**
  String get workoutGuidanceBeginnerCueRacePace;

  /// Beginner-friendly cue for fast reps or strides
  ///
  /// In en, this message translates to:
  /// **'Fast, relaxed, not frantic'**
  String get workoutGuidanceBeginnerCueFast;

  /// Beginner-friendly cue for recovery effort
  ///
  /// In en, this message translates to:
  /// **'Gentle jog, get ready for the next rep'**
  String get workoutGuidanceBeginnerCueRecovery;

  /// Detail row describing the fast part of a repeat block
  ///
  /// In en, this message translates to:
  /// **'Fast part: {guidance}'**
  String workoutGuidanceFastPart(String guidance);

  /// Detail row describing the recovery part of a repeat block
  ///
  /// In en, this message translates to:
  /// **'Recovery: {guidance}'**
  String workoutGuidanceRecoveryPart(String guidance);

  /// Detail row for a pace range
  ///
  /// In en, this message translates to:
  /// **'Pace: {pace}'**
  String workoutGuidancePaceDetail(String pace);

  /// Detail row for an effort or zone feel
  ///
  /// In en, this message translates to:
  /// **'Feel: {feel}'**
  String workoutGuidanceFeelDetail(String feel);

  /// Zone guidance with pace range
  ///
  /// In en, this message translates to:
  /// **'{label} · {paceRange} · {cue}'**
  String workoutGuidancePaceRange(String label, String paceRange, String cue);

  /// Zone guidance without pace range
  ///
  /// In en, this message translates to:
  /// **'{label} · {cue}'**
  String workoutGuidanceEffortOnly(String label, String cue);

  /// Fallback block measure when no duration or distance is available
  ///
  /// In en, this message translates to:
  /// **'Open'**
  String get workoutGuidanceOpenMeasure;

  /// Repeated workout block measure
  ///
  /// In en, this message translates to:
  /// **'{reps} x {work} · {recovery} recovery'**
  String workoutGuidanceRepeatMeasure(int reps, String work, String recovery);

  /// Fallback workout execution cue
  ///
  /// In en, this message translates to:
  /// **'Follow each block in order and keep the effort controlled.'**
  String get workoutGuidanceDefaultHow;

  /// Workout rationale by session type
  ///
  /// In en, this message translates to:
  /// **'This {sessionType} builds fitness with a clear purpose while keeping the workload intentional.'**
  String workoutGuidanceWhyForSession(String sessionType);

  /// Title of the workout options bottom sheet
  ///
  /// In en, this message translates to:
  /// **'Workout Options'**
  String get workoutOptionsTitle;

  /// Skip workout option label
  ///
  /// In en, this message translates to:
  /// **'Skip Workout'**
  String get workoutOptionsSkipWorkout;

  /// Skip workout option description
  ///
  /// In en, this message translates to:
  /// **'Removes this session from this week schedule'**
  String get workoutOptionsSkipWorkoutDescription;

  /// Restore workout option label
  ///
  /// In en, this message translates to:
  /// **'Restore Workout'**
  String get workoutOptionsRestoreWorkout;

  /// Restore workout option description
  ///
  /// In en, this message translates to:
  /// **'Put this session back on the schedule'**
  String get workoutOptionsRestoreWorkoutDescription;

  /// Title of the full plan screen
  ///
  /// In en, this message translates to:
  /// **'Full Plan'**
  String get fullPlanTitle;

  /// Title of the training history screen
  ///
  /// In en, this message translates to:
  /// **'Training History'**
  String get trainingHistoryTitle;

  /// Informational note at the top of the full plan screen
  ///
  /// In en, this message translates to:
  /// **'This is your estimated full plan. It may change over time based on your progress and training adjustments.'**
  String get fullPlanNote;

  /// Label for the weeks stat column on the full plan screen
  ///
  /// In en, this message translates to:
  /// **'WEEKS'**
  String get fullPlanWeeksLabel;

  /// Label for the total distance stat column on the full plan screen
  ///
  /// In en, this message translates to:
  /// **'DISTANCE'**
  String get fullPlanDistanceLabel;

  /// Label for the total runs stat column on the full plan screen
  ///
  /// In en, this message translates to:
  /// **'RUNS'**
  String get fullPlanRunsLabel;

  /// Week card heading, e.g. 'Week 4'
  ///
  /// In en, this message translates to:
  /// **'Week {number}'**
  String fullPlanWeekLabel(int number);

  /// Status badge label for the current week on the full plan screen
  ///
  /// In en, this message translates to:
  /// **'CURRENT'**
  String get fullPlanCurrentBadge;

  /// Status badge label for completed weeks on the full plan screen
  ///
  /// In en, this message translates to:
  /// **'DONE'**
  String get fullPlanCompletedBadge;

  /// Status badge label for upcoming weeks on the full plan screen
  ///
  /// In en, this message translates to:
  /// **'UPCOMING'**
  String get fullPlanUpcomingBadge;

  /// Section label above the week list on the full plan screen
  ///
  /// In en, this message translates to:
  /// **'SCHEDULE'**
  String get fullPlanScheduleLabel;

  /// Shown on the today screen when no training plan has been generated yet
  ///
  /// In en, this message translates to:
  /// **'Your plan is being prepared'**
  String get planNotReadyMessage;

  /// Retry button label on the plan-not-ready empty state
  ///
  /// In en, this message translates to:
  /// **'Retry'**
  String get planNotReadyRetry;

  /// Base training phase label
  ///
  /// In en, this message translates to:
  /// **'Base'**
  String get phaseBase;

  /// Build training phase label
  ///
  /// In en, this message translates to:
  /// **'Build'**
  String get phaseBuild;

  /// Specific training phase label
  ///
  /// In en, this message translates to:
  /// **'Specific'**
  String get phaseSpecific;

  /// Peak training phase label
  ///
  /// In en, this message translates to:
  /// **'Peak'**
  String get phasePeak;

  /// Taper/race training phase label
  ///
  /// In en, this message translates to:
  /// **'Taper'**
  String get phaseTaperRace;

  /// Title in the Android foreground notification when GPS tracking is active
  ///
  /// In en, this message translates to:
  /// **'Tracking Run'**
  String get activeRunGpsTrackingNotificationTitle;

  /// Body text in the Android foreground notification when GPS tracking is active
  ///
  /// In en, this message translates to:
  /// **'StrivIQ is recording your run'**
  String get activeRunGpsTrackingNotificationBody;

  /// Title of the dialog shown when GPS is required for a distance-based workout
  ///
  /// In en, this message translates to:
  /// **'GPS Required'**
  String get gpsRequiredTitle;

  /// Body text of the dialog shown when GPS is required for a distance-based workout
  ///
  /// In en, this message translates to:
  /// **'This workout has distance-based blocks and requires GPS to track your progress. Please enable location services to start this workout.'**
  String get gpsRequiredBody;

  /// Status label shown while acquiring GPS signal
  ///
  /// In en, this message translates to:
  /// **'Waiting for GPS signal'**
  String get gpsWaitForSignal;

  /// Warning label shown when GPS signal is weak
  ///
  /// In en, this message translates to:
  /// **'Weak GPS signal'**
  String get gpsWeakSignal;

  /// Status label shown when GPS signal is lost
  ///
  /// In en, this message translates to:
  /// **'GPS signal lost'**
  String get gpsLostSignal;

  /// Title chip label shown when GPS is acquiring signal
  ///
  /// In en, this message translates to:
  /// **'Acquiring'**
  String get gpsAcquiringTitle;

  /// Title chip label shown when GPS signal is weak
  ///
  /// In en, this message translates to:
  /// **'Weak Signal'**
  String get gpsWeakTitle;

  /// Button label to enable device location services from GPS required dialog
  ///
  /// In en, this message translates to:
  /// **'Enable Location Services'**
  String get gpsEnableLocationServices;

  /// Title chip label shown when GPS signal is lost
  ///
  /// In en, this message translates to:
  /// **'Signal Lost'**
  String get gpsLostTitle;

  /// CTA button to end the active run
  ///
  /// In en, this message translates to:
  /// **'End Run'**
  String get activeRunEndRun;

  /// Body text for confirmation before ending an active run
  ///
  /// In en, this message translates to:
  /// **'Ending your run will save the session and take you to the summary screen.'**
  String get activeRunEndRunConfirmBody;

  /// Status label shown when the active run is in timer-only mode without GPS
  ///
  /// In en, this message translates to:
  /// **'Timer only'**
  String get activeRunTimerOnlyLabel;

  /// Title label for the live activity or foreground notification run status field
  ///
  /// In en, this message translates to:
  /// **'Status'**
  String get activeRunStatusTitle;

  /// Status label shown in live activity or foreground notification when the active run is paused
  ///
  /// In en, this message translates to:
  /// **'Paused'**
  String get activeRunPausedStatusLabel;

  /// Status label shown in live activity or foreground notification when GPS tracking is active
  ///
  /// In en, this message translates to:
  /// **'Tracking'**
  String get activeRunTrackingStatusLabel;

  /// Button label to open app settings when location permission is permanently denied
  ///
  /// In en, this message translates to:
  /// **'Open Settings'**
  String get preRunOpenSettings;

  /// Button label to open location settings when location service is disabled
  ///
  /// In en, this message translates to:
  /// **'Enable Location Services'**
  String get preRunEnableLocationServices;

  /// Button label to start run in timer-only mode without GPS
  ///
  /// In en, this message translates to:
  /// **'Timer-only Mode'**
  String get preRunTimerOnlyMode;

  /// Title of dialog when device location services are disabled
  ///
  /// In en, this message translates to:
  /// **'Location Services Disabled'**
  String get locationServiceDisabledTitle;

  /// Body text of dialog when device location services are disabled
  ///
  /// In en, this message translates to:
  /// **'Please enable location services to track your run with GPS.'**
  String get locationServiceDisabledBody;

  /// Title of dialog when location permission is denied
  ///
  /// In en, this message translates to:
  /// **'Location Permission Denied'**
  String get locationPermissionDeniedTitle;

  /// Body text of dialog when location permission is denied
  ///
  /// In en, this message translates to:
  /// **'Location permission is required to track your run. Please grant permission in Settings.'**
  String get locationPermissionDeniedBody;

  /// Title of non-dismissible modal when GPS is lost during a distance-based block
  ///
  /// In en, this message translates to:
  /// **'GPS Signal Lost'**
  String get activeRunGpsLostAutoPauseTitle;

  /// Body of non-dismissible modal when GPS is lost during a distance-based block
  ///
  /// In en, this message translates to:
  /// **'GPS signal was lost. Your run has been auto-paused. Tap Resume to continue when GPS recovers, or End Run to finish now.'**
  String get activeRunGpsLostAutoPauseBody;

  /// Title of dismissible warning when GPS is lost during a duration-based block
  ///
  /// In en, this message translates to:
  /// **'GPS Signal Weak'**
  String get activeRunGpsLostWarningTitle;

  /// Body of dismissible warning when GPS is lost during a duration-based block
  ///
  /// In en, this message translates to:
  /// **'GPS signal is weak. Distance tracking is paused but your timer is still running.'**
  String get activeRunGpsLostWarningBody;

  /// Button to wait for GPS signal to recover
  ///
  /// In en, this message translates to:
  /// **'Wait for GPS'**
  String get activeRunWaitForGps;

  /// Button to dismiss the GPS warning modal
  ///
  /// In en, this message translates to:
  /// **'Dismiss'**
  String get activeRunDismiss;

  /// Title of error dialog when timer-only mode is requested for distance-based workout
  ///
  /// In en, this message translates to:
  /// **'Timer-Only Not Supported'**
  String get activeRunTimerOnlyRestrictionTitle;

  /// Title of dialog prompting user to enable Always location permission for background GPS tracking during active workouts
  ///
  /// In en, this message translates to:
  /// **'Allow Always Location'**
  String get allowAlwaysLocationTitle;

  /// Body text explaining why Always location permission is needed for background GPS tracking during active workouts
  ///
  /// In en, this message translates to:
  /// **'To track your distance-based run while the app is in the background, please allow Always location access in Settings.'**
  String get allowAlwaysLocationBody;

  /// Button label to open app settings to enable Always location permission
  ///
  /// In en, this message translates to:
  /// **'Open Settings'**
  String get allowAlwaysLocationOpenSettings;

  /// Title for the adaptive coaching weekly review screen
  ///
  /// In en, this message translates to:
  /// **'Coach Review'**
  String get adaptationReviewTitle;

  /// Subtitle for a pending adaptive coaching review
  ///
  /// In en, this message translates to:
  /// **'Your recent training response is ready to review.'**
  String get adaptationReviewSubtitle;

  /// Empty state title when no adaptation review exists
  ///
  /// In en, this message translates to:
  /// **'No coach review yet'**
  String get adaptationNoReviewTitle;

  /// Empty state body when no adaptation review exists
  ///
  /// In en, this message translates to:
  /// **'Generate a weekly review when this week has enough training feedback.'**
  String get adaptationNoReviewBody;

  /// Button label to request an adaptive coaching review
  ///
  /// In en, this message translates to:
  /// **'Generate Review'**
  String get adaptationGenerateReview;

  /// Button label to view adaptation patch diff
  ///
  /// In en, this message translates to:
  /// **'Review Changes'**
  String get adaptationReviewChanges;

  /// Button label to dismiss a pending adaptation review
  ///
  /// In en, this message translates to:
  /// **'Keep Original Plan'**
  String get adaptationKeepOriginal;

  /// Button label to accept an adaptation review and apply plan changes
  ///
  /// In en, this message translates to:
  /// **'Apply Changes'**
  String get adaptationApplyChanges;

  /// Title for adaptation plan diff screen
  ///
  /// In en, this message translates to:
  /// **'Plan Changes'**
  String get adaptationPlanDiffTitle;

  /// Section title for adaptation weekly metrics
  ///
  /// In en, this message translates to:
  /// **'Weekly Snapshot'**
  String get adaptationWeeklySnapshot;

  /// Metric label for sessions in adaptation review
  ///
  /// In en, this message translates to:
  /// **'Sessions'**
  String get adaptationSessionsLabel;

  /// Metric label for recovery flags in adaptation review
  ///
  /// In en, this message translates to:
  /// **'Recovery'**
  String get adaptationRecoveryLabel;

  /// Metric label for pain flags in adaptation review
  ///
  /// In en, this message translates to:
  /// **'Pain'**
  String get adaptationPainLabel;

  /// Completed sessions count in adaptation review
  ///
  /// In en, this message translates to:
  /// **'{completed} of {planned} sessions'**
  String adaptationCompletedSessions(int completed, int planned);

  /// Completed and planned distance in adaptation review
  ///
  /// In en, this message translates to:
  /// **'{completed} / {planned}'**
  String adaptationDistanceProgress(String completed, String planned);

  /// Recovery flag count in adaptation review
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =0{No recovery flags} =1{1 recovery flag} other{{count} recovery flags}}'**
  String adaptationRecoveryFlags(int count);

  /// Pain flag count in adaptation review
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =0{No pain flags} =1{1 pain flag} other{{count} pain flags}}'**
  String adaptationPainFlags(int count);

  /// Empty state for adaptation diff with no patches
  ///
  /// In en, this message translates to:
  /// **'No session changes proposed.'**
  String get adaptationNoChanges;

  /// Before and after value in adaptation diff
  ///
  /// In en, this message translates to:
  /// **'{before} → {after}'**
  String adaptationBeforeAfter(String before, String after);

  /// Progress section title for adaptation review history
  ///
  /// In en, this message translates to:
  /// **'Coach Adjustments'**
  String get adaptationHistoryTitle;

  /// Empty state for adaptation review history
  ///
  /// In en, this message translates to:
  /// **'No plan adjustments yet.'**
  String get adaptationHistoryEmpty;

  /// Home card title for adaptive coaching
  ///
  /// In en, this message translates to:
  /// **'Coach check'**
  String get adaptationHomeCardTitle;

  /// Home card body when a review is pending
  ///
  /// In en, this message translates to:
  /// **'A weekly plan review is ready.'**
  String get adaptationHomePendingBody;

  /// Home card body when a review can be generated
  ///
  /// In en, this message translates to:
  /// **'Your week has enough feedback for a coach review.'**
  String get adaptationHomeTriggerBody;

  /// Error shown when a coach review action fails
  ///
  /// In en, this message translates to:
  /// **'We couldn’t complete that coach action. Try again.'**
  String get adaptationActionError;

  /// Adaptation summary for on-track week
  ///
  /// In en, this message translates to:
  /// **'You are on track this week.'**
  String get adaptationSummaryOnTrack;

  /// Adaptation summary for too aggressive week
  ///
  /// In en, this message translates to:
  /// **'This week looked slightly aggressive.'**
  String get adaptationSummaryTooAggressive;

  /// Adaptation summary for recovery-needed week
  ///
  /// In en, this message translates to:
  /// **'Recovery should come first this week.'**
  String get adaptationSummaryRecoveryNeeded;

  /// Adaptation summary for schedule mismatch week
  ///
  /// In en, this message translates to:
  /// **'Your schedule did not match the plan.'**
  String get adaptationSummaryScheduleMismatch;

  /// Adaptation summary for too easy week
  ///
  /// In en, this message translates to:
  /// **'This week looked manageable.'**
  String get adaptationSummaryTooEasy;

  /// Adaptation summary for insufficient data
  ///
  /// In en, this message translates to:
  /// **'There is not enough feedback to change the plan yet.'**
  String get adaptationSummaryInsufficientData;

  /// Adaptation summary when adaptation generation failed
  ///
  /// In en, this message translates to:
  /// **'The coach review could not safely update the plan.'**
  String get adaptationSummaryFailed;

  /// Reason label for pain adaptation signal
  ///
  /// In en, this message translates to:
  /// **'Pain was reported.'**
  String get adaptationReasonPainReported;

  /// Reason label for high effort and recovery adaptation signal
  ///
  /// In en, this message translates to:
  /// **'Effort and recovery signals were elevated.'**
  String get adaptationReasonHighEffortRecovery;

  /// Reason label for missed sessions adaptation signal
  ///
  /// In en, this message translates to:
  /// **'Several sessions were missed or skipped.'**
  String get adaptationReasonMissedSessions;

  /// Reason label for on-track adaptation signal
  ///
  /// In en, this message translates to:
  /// **'Training response matched the plan.'**
  String get adaptationReasonOnTrack;

  /// Reason label for insufficient adaptation data
  ///
  /// In en, this message translates to:
  /// **'More completed sessions are needed.'**
  String get adaptationReasonInsufficientData;

  /// Reason label for no-change adaptation patch
  ///
  /// In en, this message translates to:
  /// **'The plan can stay unchanged.'**
  String get adaptationReasonNoChange;

  /// Reason label when adaptation generation failed
  ///
  /// In en, this message translates to:
  /// **'The review fell back to a safe no-change recommendation.'**
  String get adaptationReasonGenerationFailed;

  /// Patch type label for no change
  ///
  /// In en, this message translates to:
  /// **'No change'**
  String get adaptationPatchNoChange;

  /// Patch type label for reducing a session
  ///
  /// In en, this message translates to:
  /// **'Reduce session'**
  String get adaptationPatchReduceSession;

  /// Patch type label for replacing a session
  ///
  /// In en, this message translates to:
  /// **'Replace session'**
  String get adaptationPatchReplaceSession;

  /// Patch type label for moving a session
  ///
  /// In en, this message translates to:
  /// **'Move session'**
  String get adaptationPatchMoveSession;

  /// Patch type label for shortening a long run
  ///
  /// In en, this message translates to:
  /// **'Shorten long run'**
  String get adaptationPatchShortenLongRun;

  /// Patch type label for repeating a week
  ///
  /// In en, this message translates to:
  /// **'Repeat week'**
  String get adaptationPatchRepeatWeek;

  /// Patch type label for a slight progression
  ///
  /// In en, this message translates to:
  /// **'Progress slightly'**
  String get adaptationPatchProgressSlightly;

  /// Adaptation review pending status label
  ///
  /// In en, this message translates to:
  /// **'Pending'**
  String get adaptationStatusPending;

  /// Adaptation review accepted status label
  ///
  /// In en, this message translates to:
  /// **'Applied'**
  String get adaptationStatusAccepted;

  /// Adaptation review dismissed status label
  ///
  /// In en, this message translates to:
  /// **'Dismissed'**
  String get adaptationStatusDismissed;

  /// Adaptation review failed status label
  ///
  /// In en, this message translates to:
  /// **'Failed'**
  String get adaptationStatusFailed;

  /// No description provided for @editGoalFormTitle.
  ///
  /// In en, this message translates to:
  /// **'Edit Goal'**
  String get editGoalFormTitle;

  /// No description provided for @editGoalFormSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Update the race you are already training for. Your completed progress stays intact.'**
  String get editGoalFormSubtitle;

  /// No description provided for @editGoalDistanceSection.
  ///
  /// In en, this message translates to:
  /// **'Race distance'**
  String get editGoalDistanceSection;

  /// No description provided for @editGoalFixedDateSection.
  ///
  /// In en, this message translates to:
  /// **'Fixed race date'**
  String get editGoalFixedDateSection;

  /// No description provided for @editGoalPreviewChanges.
  ///
  /// In en, this message translates to:
  /// **'Preview changes'**
  String get editGoalPreviewChanges;

  /// No description provided for @editGoalPreviewLoading.
  ///
  /// In en, this message translates to:
  /// **'Building your updated plan preview…'**
  String get editGoalPreviewLoading;

  /// No description provided for @editGoalRetry.
  ///
  /// In en, this message translates to:
  /// **'Try again'**
  String get editGoalRetry;

  /// No description provided for @editGoalErrorAuth.
  ///
  /// In en, this message translates to:
  /// **'Sign in again to edit your goal.'**
  String get editGoalErrorAuth;

  /// No description provided for @editGoalErrorInvalid.
  ///
  /// In en, this message translates to:
  /// **'Check the goal details and try again.'**
  String get editGoalErrorInvalid;

  /// No description provided for @editGoalErrorTimeout.
  ///
  /// In en, this message translates to:
  /// **'The preview took too long. Try again.'**
  String get editGoalErrorTimeout;

  /// No description provided for @editGoalErrorStale.
  ///
  /// In en, this message translates to:
  /// **'Your active plan changed. Generate a fresh preview.'**
  String get editGoalErrorStale;

  /// No description provided for @editGoalErrorExpired.
  ///
  /// In en, this message translates to:
  /// **'This preview expired. Generate a fresh one.'**
  String get editGoalErrorExpired;

  /// No description provided for @editGoalErrorConflict.
  ///
  /// In en, this message translates to:
  /// **'This preview can no longer be applied.'**
  String get editGoalErrorConflict;

  /// No description provided for @editGoalErrorParse.
  ///
  /// In en, this message translates to:
  /// **'We could not read the updated plan.'**
  String get editGoalErrorParse;

  /// No description provided for @editGoalErrorGeneric.
  ///
  /// In en, this message translates to:
  /// **'Something went wrong. Try again.'**
  String get editGoalErrorGeneric;

  /// No description provided for @editGoalPreviewTitle.
  ///
  /// In en, this message translates to:
  /// **'Review Goal Changes'**
  String get editGoalPreviewTitle;

  /// No description provided for @editGoalComparisonSection.
  ///
  /// In en, this message translates to:
  /// **'Goal comparison'**
  String get editGoalComparisonSection;

  /// No description provided for @editGoalCurrentLabel.
  ///
  /// In en, this message translates to:
  /// **'Current'**
  String get editGoalCurrentLabel;

  /// No description provided for @editGoalProposedLabel.
  ///
  /// In en, this message translates to:
  /// **'Proposed'**
  String get editGoalProposedLabel;

  /// No description provided for @editGoalNoFixedDate.
  ///
  /// In en, this message translates to:
  /// **'No fixed date'**
  String get editGoalNoFixedDate;

  /// No description provided for @editGoalWarningShortNoticeTitle.
  ///
  /// In en, this message translates to:
  /// **'Short preparation window'**
  String get editGoalWarningShortNoticeTitle;

  /// No description provided for @editGoalWarningShortNoticeBody.
  ///
  /// In en, this message translates to:
  /// **'Your race is within 4 weeks. The plan will prioritize a safer build and taper.'**
  String get editGoalWarningShortNoticeBody;

  /// No description provided for @editGoalImpactSection.
  ///
  /// In en, this message translates to:
  /// **'Plan impact'**
  String get editGoalImpactSection;

  /// No description provided for @editGoalAddedDetailsSection.
  ///
  /// In en, this message translates to:
  /// **'Added workouts'**
  String get editGoalAddedDetailsSection;

  /// No description provided for @editGoalRemovedDetailsSection.
  ///
  /// In en, this message translates to:
  /// **'Removed workouts'**
  String get editGoalRemovedDetailsSection;

  /// No description provided for @editGoalChangedDetailsSection.
  ///
  /// In en, this message translates to:
  /// **'Changed workouts'**
  String get editGoalChangedDetailsSection;

  /// No description provided for @editGoalPreservedCount.
  ///
  /// In en, this message translates to:
  /// **'{count} sessions preserved'**
  String editGoalPreservedCount(int count);

  /// No description provided for @editGoalAddedCount.
  ///
  /// In en, this message translates to:
  /// **'{count} sessions added'**
  String editGoalAddedCount(int count);

  /// No description provided for @editGoalRemovedCount.
  ///
  /// In en, this message translates to:
  /// **'{count} sessions removed'**
  String editGoalRemovedCount(int count);

  /// No description provided for @editGoalChangedCount.
  ///
  /// In en, this message translates to:
  /// **'{count} sessions changed'**
  String editGoalChangedCount(int count);

  /// No description provided for @editGoalTotalWeeks.
  ///
  /// In en, this message translates to:
  /// **'{count} total weeks'**
  String editGoalTotalWeeks(int count);

  /// No description provided for @editGoalEndsOn.
  ///
  /// In en, this message translates to:
  /// **'Ends {date}'**
  String editGoalEndsOn(String date);

  /// No description provided for @editGoalScheduleSection.
  ///
  /// In en, this message translates to:
  /// **'Proposed schedule'**
  String get editGoalScheduleSection;

  /// No description provided for @editGoalWeekLabel.
  ///
  /// In en, this message translates to:
  /// **'Week {week}'**
  String editGoalWeekLabel(int week);

  /// No description provided for @editGoalSessionLine.
  ///
  /// In en, this message translates to:
  /// **'{date} · {session}'**
  String editGoalSessionLine(String date, String session);

  /// No description provided for @editGoalApplyChanges.
  ///
  /// In en, this message translates to:
  /// **'Apply changes'**
  String get editGoalApplyChanges;

  /// No description provided for @editGoalKeepCurrent.
  ///
  /// In en, this message translates to:
  /// **'Keep current goal'**
  String get editGoalKeepCurrent;

  /// No description provided for @editGoalFreshPreview.
  ///
  /// In en, this message translates to:
  /// **'Generate a fresh preview'**
  String get editGoalFreshPreview;

  /// No description provided for @editGoalPreviewExpired.
  ///
  /// In en, this message translates to:
  /// **'This preview has expired and cannot be applied.'**
  String get editGoalPreviewExpired;

  /// No description provided for @editGoalCurrentGoalLabel.
  ///
  /// In en, this message translates to:
  /// **'Your current goal'**
  String get editGoalCurrentGoalLabel;

  /// No description provided for @editGoalWhatChangedTitle.
  ///
  /// In en, this message translates to:
  /// **'What changed?'**
  String get editGoalWhatChangedTitle;

  /// No description provided for @editGoalWhatChangedSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Choose only the parts of your goal you want to update.'**
  String get editGoalWhatChangedSubtitle;

  /// No description provided for @editGoalChangeDistanceTitle.
  ///
  /// In en, this message translates to:
  /// **'Race distance'**
  String get editGoalChangeDistanceTitle;

  /// No description provided for @editGoalChangeDistanceSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Train for a different race distance.'**
  String get editGoalChangeDistanceSubtitle;

  /// No description provided for @editGoalChangeDateTitle.
  ///
  /// In en, this message translates to:
  /// **'Race date'**
  String get editGoalChangeDateTitle;

  /// No description provided for @editGoalChangeDateSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Move, add, or remove your race date.'**
  String get editGoalChangeDateSubtitle;

  /// No description provided for @editGoalDiscard.
  ///
  /// In en, this message translates to:
  /// **'Discard changes'**
  String get editGoalDiscard;

  /// No description provided for @editGoalDetailsTitle.
  ///
  /// In en, this message translates to:
  /// **'Update your goal'**
  String get editGoalDetailsTitle;

  /// No description provided for @editGoalDetailsSubtitle.
  ///
  /// In en, this message translates to:
  /// **'We will build a new plan around these changes while keeping your completed progress.'**
  String get editGoalDetailsSubtitle;

  /// No description provided for @editGoalHasDate.
  ///
  /// In en, this message translates to:
  /// **'I have a date'**
  String get editGoalHasDate;

  /// No description provided for @editGoalNoDate.
  ///
  /// In en, this message translates to:
  /// **'No fixed date'**
  String get editGoalNoDate;

  /// No description provided for @editGoalNoDateNote.
  ///
  /// In en, this message translates to:
  /// **'We will use a standard build without a race-specific taper.'**
  String get editGoalNoDateNote;

  /// No description provided for @editGoalUpdatedSincePreview.
  ///
  /// In en, this message translates to:
  /// **'Your active plan changed, so this preview will be rebuilt from the latest plan.'**
  String get editGoalUpdatedSincePreview;

  /// No description provided for @editGoalDatePastError.
  ///
  /// In en, this message translates to:
  /// **'Choose today or a future race date.'**
  String get editGoalDatePastError;

  /// No description provided for @editGoalFitnessCheckTitle.
  ///
  /// In en, this message translates to:
  /// **'Let’s ground this in your running'**
  String get editGoalFitnessCheckTitle;

  /// No description provided for @editGoalFitnessCheckSubtitle.
  ///
  /// In en, this message translates to:
  /// **'We need one recent hard effort before we estimate this goal. You can use a recent run, enter a result, or schedule a benchmark.'**
  String get editGoalFitnessCheckSubtitle;

  /// No description provided for @editGoalRecommendedResult.
  ///
  /// In en, this message translates to:
  /// **'Suggested recent results'**
  String get editGoalRecommendedResult;

  /// No description provided for @editGoalOtherOptions.
  ///
  /// In en, this message translates to:
  /// **'Other options'**
  String get editGoalOtherOptions;

  /// No description provided for @editGoalEnterResult.
  ///
  /// In en, this message translates to:
  /// **'Enter a recent result'**
  String get editGoalEnterResult;

  /// No description provided for @editGoalEnterResultSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Add a recent hard running effort you trust.'**
  String get editGoalEnterResultSubtitle;

  /// No description provided for @editGoalScheduleBenchmark.
  ///
  /// In en, this message translates to:
  /// **'Schedule a benchmark'**
  String get editGoalScheduleBenchmark;

  /// No description provided for @editGoalScheduleBenchmarkSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Choose a safe date for a separate fitness check.'**
  String get editGoalScheduleBenchmarkSubtitle;

  /// No description provided for @editGoalManualResultSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Use a recent hard effort. This sets an estimate range; it does not change your workout paces directly.'**
  String get editGoalManualResultSubtitle;

  /// No description provided for @editGoalResultDistance.
  ///
  /// In en, this message translates to:
  /// **'Distance'**
  String get editGoalResultDistance;

  /// No description provided for @editGoalResultDistanceHint.
  ///
  /// In en, this message translates to:
  /// **'Kilometers, for example 5'**
  String get editGoalResultDistanceHint;

  /// No description provided for @editGoalResultTime.
  ///
  /// In en, this message translates to:
  /// **'Time'**
  String get editGoalResultTime;

  /// No description provided for @editGoalResultTimeHint.
  ///
  /// In en, this message translates to:
  /// **'HH:MM:SS'**
  String get editGoalResultTimeHint;

  /// No description provided for @editGoalResultDate.
  ///
  /// In en, this message translates to:
  /// **'When did you run it?'**
  String get editGoalResultDate;

  /// No description provided for @editGoalHardEffortQuestion.
  ///
  /// In en, this message translates to:
  /// **'Was this a hard, sustained effort?'**
  String get editGoalHardEffortQuestion;

  /// No description provided for @editGoalResultValidation.
  ///
  /// In en, this message translates to:
  /// **'Enter a positive distance, a time in HH:MM:SS, and the date of a hard effort.'**
  String get editGoalResultValidation;

  /// No description provided for @editGoalUseResult.
  ///
  /// In en, this message translates to:
  /// **'Use this result'**
  String get editGoalUseResult;

  /// No description provided for @editGoalBenchmarkTitle.
  ///
  /// In en, this message translates to:
  /// **'Schedule a fitness check'**
  String get editGoalBenchmarkTitle;

  /// No description provided for @editGoalBenchmarkFiveKExplanation.
  ///
  /// In en, this message translates to:
  /// **'A controlled 5K gives us the clearest current fitness signal. This is separate from your training plan.'**
  String get editGoalBenchmarkFiveKExplanation;

  /// No description provided for @editGoalBenchmarkOneKExplanation.
  ///
  /// In en, this message translates to:
  /// **'A controlled 1K is the safer short fitness check right now. This is separate from your training plan.'**
  String get editGoalBenchmarkOneKExplanation;

  /// No description provided for @editGoalSafeDatesLabel.
  ///
  /// In en, this message translates to:
  /// **'Recommended dates'**
  String get editGoalSafeDatesLabel;

  /// No description provided for @editGoalNoSafeDates.
  ///
  /// In en, this message translates to:
  /// **'There are no safe benchmark dates in this plan right now. Enter a recent result instead.'**
  String get editGoalNoSafeDates;

  /// No description provided for @editGoalBenchmarkPlanNote.
  ///
  /// In en, this message translates to:
  /// **'Scheduling this does not add or replace a session in your active plan.'**
  String get editGoalBenchmarkPlanNote;

  /// No description provided for @editGoalScheduleAssessmentButton.
  ///
  /// In en, this message translates to:
  /// **'Schedule fitness check'**
  String get editGoalScheduleAssessmentButton;

  /// No description provided for @editGoalInProgressTitle.
  ///
  /// In en, this message translates to:
  /// **'Fitness check scheduled'**
  String get editGoalInProgressTitle;

  /// No description provided for @editGoalInProgressSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Your current plan stays unchanged. Add the result when you have completed it to continue editing your goal.'**
  String get editGoalInProgressSubtitle;

  /// No description provided for @editGoalEnterAssessmentResult.
  ///
  /// In en, this message translates to:
  /// **'Enter fitness check result'**
  String get editGoalEnterAssessmentResult;

  /// No description provided for @editGoalUseAnotherResult.
  ///
  /// In en, this message translates to:
  /// **'Use another recent result'**
  String get editGoalUseAnotherResult;

  /// No description provided for @editGoalSuggestedActivity.
  ///
  /// In en, this message translates to:
  /// **'{date} · {distance} km in {time}'**
  String editGoalSuggestedActivity(String date, String distance, String time);

  /// No description provided for @editGoalUseThisActivity.
  ///
  /// In en, this message translates to:
  /// **'Use this result'**
  String get editGoalUseThisActivity;

  /// No description provided for @editGoalBenchmarkFiveK.
  ///
  /// In en, this message translates to:
  /// **'5K fitness check'**
  String get editGoalBenchmarkFiveK;

  /// No description provided for @editGoalBenchmarkOneK.
  ///
  /// In en, this message translates to:
  /// **'1K fitness check'**
  String get editGoalBenchmarkOneK;

  /// No description provided for @editGoalAssessmentScheduled.
  ///
  /// In en, this message translates to:
  /// **'Scheduled separately from your plan'**
  String get editGoalAssessmentScheduled;

  /// No description provided for @editGoalEstimateSection.
  ///
  /// In en, this message translates to:
  /// **'Estimated finish range'**
  String get editGoalEstimateSection;

  /// No description provided for @editGoalEstimatedFinishRange.
  ///
  /// In en, this message translates to:
  /// **'{faster} to {slower}'**
  String editGoalEstimatedFinishRange(String faster, String slower);

  /// No description provided for @editGoalEstimateConfidence.
  ///
  /// In en, this message translates to:
  /// **'{confidence} confidence from your recent evidence'**
  String editGoalEstimateConfidence(String confidence);

  /// No description provided for @editGoalConfidenceHigh.
  ///
  /// In en, this message translates to:
  /// **'High'**
  String get editGoalConfidenceHigh;

  /// No description provided for @editGoalConfidenceMedium.
  ///
  /// In en, this message translates to:
  /// **'Medium'**
  String get editGoalConfidenceMedium;

  /// No description provided for @editGoalConfidenceLimited.
  ///
  /// In en, this message translates to:
  /// **'Limited'**
  String get editGoalConfidenceLimited;

  /// No description provided for @editGoalEvidenceUsed.
  ///
  /// In en, this message translates to:
  /// **'Evidence used'**
  String get editGoalEvidenceUsed;

  /// No description provided for @editGoalEvidenceManualRecentHardResult.
  ///
  /// In en, this message translates to:
  /// **'Recent hard running result'**
  String get editGoalEvidenceManualRecentHardResult;

  /// No description provided for @editGoalEvidenceCompletedAssessment.
  ///
  /// In en, this message translates to:
  /// **'Completed fitness check'**
  String get editGoalEvidenceCompletedAssessment;

  /// No description provided for @editGoalNextTwoWeeks.
  ///
  /// In en, this message translates to:
  /// **'Your next two weeks'**
  String get editGoalNextTwoWeeks;

  /// No description provided for @editGoalFullProposedPlan.
  ///
  /// In en, this message translates to:
  /// **'View the rest of the proposed plan'**
  String get editGoalFullProposedPlan;

  /// No description provided for @editGoalWarningRaceWeekTitle.
  ///
  /// In en, this message translates to:
  /// **'Race-week plan'**
  String get editGoalWarningRaceWeekTitle;

  /// No description provided for @editGoalWarningRaceWeekBody.
  ///
  /// In en, this message translates to:
  /// **'With less than a week to go, the update focuses on recovery, a short shakeout, and race-day guidance.'**
  String get editGoalWarningRaceWeekBody;

  /// No description provided for @editGoalWarningReadinessGapTitle.
  ///
  /// In en, this message translates to:
  /// **'Readiness check'**
  String get editGoalWarningReadinessGapTitle;

  /// No description provided for @editGoalWarningReadinessGapBody.
  ///
  /// In en, this message translates to:
  /// **'The plan keeps the build conservative while your recent training catches up with this goal.'**
  String get editGoalWarningReadinessGapBody;

  /// No description provided for @editGoalWarningLimitedEvidenceTitle.
  ///
  /// In en, this message translates to:
  /// **'Limited evidence'**
  String get editGoalWarningLimitedEvidenceTitle;

  /// No description provided for @editGoalWarningLimitedEvidenceBody.
  ///
  /// In en, this message translates to:
  /// **'Your estimated range is intentionally wide until we have more recent hard-effort data.'**
  String get editGoalWarningLimitedEvidenceBody;

  /// No description provided for @editGoalWarningNoFixedDateTitle.
  ///
  /// In en, this message translates to:
  /// **'Flexible timing'**
  String get editGoalWarningNoFixedDateTitle;

  /// No description provided for @editGoalWarningNoFixedDateBody.
  ///
  /// In en, this message translates to:
  /// **'This plan uses a standard build and does not schedule a race-specific taper.'**
  String get editGoalWarningNoFixedDateBody;

  /// No description provided for @editGoalSuccessTitle.
  ///
  /// In en, this message translates to:
  /// **'Your updated plan is ready'**
  String get editGoalSuccessTitle;

  /// No description provided for @editGoalSuccessSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Your completed progress is preserved. The new plan starts from your next unfinished session.'**
  String get editGoalSuccessSubtitle;

  /// No description provided for @editGoalProgressPreserved.
  ///
  /// In en, this message translates to:
  /// **'{count} completed or skipped sessions preserved'**
  String editGoalProgressPreserved(int count);

  /// No description provided for @editGoalNextWorkout.
  ///
  /// In en, this message translates to:
  /// **'Next workout: {date} · {workout}'**
  String editGoalNextWorkout(String date, String workout);

  /// No description provided for @editGoalViewPlan.
  ///
  /// In en, this message translates to:
  /// **'View plan'**
  String get editGoalViewPlan;

  /// No description provided for @changeScheduleTitle.
  ///
  /// In en, this message translates to:
  /// **'Change schedule'**
  String get changeScheduleTitle;

  /// No description provided for @changeScheduleStepProgress.
  ///
  /// In en, this message translates to:
  /// **'Step {step} of {total}'**
  String changeScheduleStepProgress(int step, int total);

  /// No description provided for @changeScheduleAvailabilityTitle.
  ///
  /// In en, this message translates to:
  /// **'When can you run?'**
  String get changeScheduleAvailabilityTitle;

  /// No description provided for @changeScheduleAvailabilitySubtitle.
  ///
  /// In en, this message translates to:
  /// **'Choose the days you can realistically train and, if useful, add a time limit.'**
  String get changeScheduleAvailabilitySubtitle;

  /// No description provided for @changeScheduleAvailableDays.
  ///
  /// In en, this message translates to:
  /// **'Available days'**
  String get changeScheduleAvailableDays;

  /// No description provided for @changeScheduleRunningDays.
  ///
  /// In en, this message translates to:
  /// **'{count} running days each week'**
  String changeScheduleRunningDays(int count);

  /// No description provided for @changeScheduleAvailable.
  ///
  /// In en, this message translates to:
  /// **'Available'**
  String get changeScheduleAvailable;

  /// No description provided for @changeScheduleUnavailable.
  ///
  /// In en, this message translates to:
  /// **'Unavailable'**
  String get changeScheduleUnavailable;

  /// No description provided for @changeScheduleDayToggleSemantics.
  ///
  /// In en, this message translates to:
  /// **'{day}: {availability}'**
  String changeScheduleDayToggleSemantics(String day, String availability);

  /// No description provided for @changeScheduleDurationCap.
  ///
  /// In en, this message translates to:
  /// **'Time limit'**
  String get changeScheduleDurationCap;

  /// No description provided for @changeScheduleNoCap.
  ///
  /// In en, this message translates to:
  /// **'No limit'**
  String get changeScheduleNoCap;

  /// No description provided for @changeScheduleCapMinutes.
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String changeScheduleCapMinutes(int minutes);

  /// No description provided for @changeScheduleCapChoiceSemantics.
  ///
  /// In en, this message translates to:
  /// **'{day} time limit: {cap}'**
  String changeScheduleCapChoiceSemantics(String day, String cap);

  /// No description provided for @changeScheduleStepContinue.
  ///
  /// In en, this message translates to:
  /// **'Continue'**
  String get changeScheduleStepContinue;

  /// No description provided for @changeScheduleStepBack.
  ///
  /// In en, this message translates to:
  /// **'Back'**
  String get changeScheduleStepBack;

  /// No description provided for @changeScheduleLongRunTitle.
  ///
  /// In en, this message translates to:
  /// **'Long run preferences'**
  String get changeScheduleLongRunTitle;

  /// No description provided for @changeScheduleLongRunSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Choose a primary long-run day and an optional backup day.'**
  String get changeScheduleLongRunSubtitle;

  /// No description provided for @changeSchedulePrimaryLongRun.
  ///
  /// In en, this message translates to:
  /// **'Primary long-run day'**
  String get changeSchedulePrimaryLongRun;

  /// No description provided for @changeScheduleBackupLongRun.
  ///
  /// In en, this message translates to:
  /// **'Backup long-run day'**
  String get changeScheduleBackupLongRun;

  /// No description provided for @changeScheduleNoBackup.
  ///
  /// In en, this message translates to:
  /// **'No backup day'**
  String get changeScheduleNoBackup;

  /// No description provided for @changeScheduleSameDayTitle.
  ///
  /// In en, this message translates to:
  /// **'Run and strength on the same day'**
  String get changeScheduleSameDayTitle;

  /// No description provided for @changeScheduleSameDaySeparate.
  ///
  /// In en, this message translates to:
  /// **'Separate sessions'**
  String get changeScheduleSameDaySeparate;

  /// No description provided for @changeScheduleSameDaySeparateSubtitle.
  ///
  /// In en, this message translates to:
  /// **'A run and strength session can share a day.'**
  String get changeScheduleSameDaySeparateSubtitle;

  /// No description provided for @changeScheduleSameDayAvoid.
  ///
  /// In en, this message translates to:
  /// **'Avoid the same day'**
  String get changeScheduleSameDayAvoid;

  /// No description provided for @changeScheduleSameDayAvoidSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Keep run and strength sessions on different days when possible.'**
  String get changeScheduleSameDayAvoidSubtitle;

  /// No description provided for @changeScheduleOptionSemantics.
  ///
  /// In en, this message translates to:
  /// **'{label}: {state}'**
  String changeScheduleOptionSemantics(String label, String state);

  /// No description provided for @changeScheduleSelected.
  ///
  /// In en, this message translates to:
  /// **'Selected'**
  String get changeScheduleSelected;

  /// No description provided for @changeScheduleNotSelected.
  ///
  /// In en, this message translates to:
  /// **'Not selected'**
  String get changeScheduleNotSelected;

  /// No description provided for @changeScheduleReviewTitle.
  ///
  /// In en, this message translates to:
  /// **'Review your schedule'**
  String get changeScheduleReviewTitle;

  /// No description provided for @changeScheduleReviewSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Choose when the updated schedule should take effect, then preview the changes.'**
  String get changeScheduleReviewSubtitle;

  /// No description provided for @changeScheduleEffectiveWeek.
  ///
  /// In en, this message translates to:
  /// **'Take effect'**
  String get changeScheduleEffectiveWeek;

  /// No description provided for @changeScheduleEffectiveCurrent.
  ///
  /// In en, this message translates to:
  /// **'This week'**
  String get changeScheduleEffectiveCurrent;

  /// No description provided for @changeScheduleEffectiveCurrentSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Apply the changes from the current training week.'**
  String get changeScheduleEffectiveCurrentSubtitle;

  /// No description provided for @changeScheduleEffectiveNext.
  ///
  /// In en, this message translates to:
  /// **'Next week'**
  String get changeScheduleEffectiveNext;

  /// No description provided for @changeScheduleEffectiveNextSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Keep this week as it is and activate the change next week.'**
  String get changeScheduleEffectiveNextSubtitle;

  /// No description provided for @changeScheduleReviewAvailability.
  ///
  /// In en, this message translates to:
  /// **'Available days: {days}'**
  String changeScheduleReviewAvailability(String days);

  /// No description provided for @changeScheduleReviewLongRun.
  ///
  /// In en, this message translates to:
  /// **'Long run: {day}'**
  String changeScheduleReviewLongRun(String day);

  /// No description provided for @changeScheduleReviewBackup.
  ///
  /// In en, this message translates to:
  /// **'Backup: {day}'**
  String changeScheduleReviewBackup(String day);

  /// No description provided for @changeScheduleReviewSameDay.
  ///
  /// In en, this message translates to:
  /// **'Run and strength: {preference}'**
  String changeScheduleReviewSameDay(String preference);

  /// No description provided for @changeSchedulePreview.
  ///
  /// In en, this message translates to:
  /// **'Preview changes'**
  String get changeSchedulePreview;

  /// No description provided for @changeSchedulePreviewing.
  ///
  /// In en, this message translates to:
  /// **'Building your schedule preview…'**
  String get changeSchedulePreviewing;

  /// No description provided for @changeScheduleLoading.
  ///
  /// In en, this message translates to:
  /// **'Loading your schedule…'**
  String get changeScheduleLoading;

  /// No description provided for @changeScheduleLoadingSubtitle.
  ///
  /// In en, this message translates to:
  /// **'We are preparing your current schedule.'**
  String get changeScheduleLoadingSubtitle;

  /// No description provided for @changeSchedulePreviewTitle.
  ///
  /// In en, this message translates to:
  /// **'Schedule preview'**
  String get changeSchedulePreviewTitle;

  /// No description provided for @changeScheduleEffectiveDate.
  ///
  /// In en, this message translates to:
  /// **'Effective {date}'**
  String changeScheduleEffectiveDate(String date);

  /// No description provided for @changeSchedulePreviewWarnings.
  ///
  /// In en, this message translates to:
  /// **'Things to know'**
  String get changeSchedulePreviewWarnings;

  /// No description provided for @changeSchedulePreviewImpacts.
  ///
  /// In en, this message translates to:
  /// **'Planned changes'**
  String get changeSchedulePreviewImpacts;

  /// No description provided for @changeSchedulePreviewChangeSummary.
  ///
  /// In en, this message translates to:
  /// **'Change summary'**
  String get changeSchedulePreviewChangeSummary;

  /// No description provided for @changeSchedulePreviewGoalImpact.
  ///
  /// In en, this message translates to:
  /// **'{moved} moved · {shortened} shortened · {removed} removed · {split} split'**
  String changeSchedulePreviewGoalImpact(
    int moved,
    int shortened,
    int removed,
    int split,
  );

  /// No description provided for @changeSchedulePreviewCandidateSessions.
  ///
  /// In en, this message translates to:
  /// **'{count} sessions in the proposed plan'**
  String changeSchedulePreviewCandidateSessions(int count);

  /// No description provided for @changeSchedulePreviewNoWarnings.
  ///
  /// In en, this message translates to:
  /// **'No additional warnings.'**
  String get changeSchedulePreviewNoWarnings;

  /// No description provided for @changeSchedulePreviewNoImpacts.
  ///
  /// In en, this message translates to:
  /// **'No workouts need to move or change.'**
  String get changeSchedulePreviewNoImpacts;

  /// No description provided for @changeScheduleWarningLongRunBackup.
  ///
  /// In en, this message translates to:
  /// **'Some long runs may use your backup day.'**
  String get changeScheduleWarningLongRunBackup;

  /// No description provided for @changeScheduleWarningShortenedForTimeCap.
  ///
  /// In en, this message translates to:
  /// **'Some workouts may be shortened to fit your time limits.'**
  String get changeScheduleWarningShortenedForTimeCap;

  /// No description provided for @changeScheduleWarningRemovedForConstraints.
  ///
  /// In en, this message translates to:
  /// **'Some workouts may be removed because the new schedule is too constrained.'**
  String get changeScheduleWarningRemovedForConstraints;

  /// No description provided for @changeScheduleWarningImmutablePreserved.
  ///
  /// In en, this message translates to:
  /// **'Completed or in-progress workouts stay unchanged.'**
  String get changeScheduleWarningImmutablePreserved;

  /// No description provided for @changeScheduleWarningOneRun.
  ///
  /// In en, this message translates to:
  /// **'At least one week may have only one running day.'**
  String get changeScheduleWarningOneRun;

  /// No description provided for @changeScheduleWarningConstraintsNotFullySupported.
  ///
  /// In en, this message translates to:
  /// **'Not every preference can be met in every week.'**
  String get changeScheduleWarningConstraintsNotFullySupported;

  /// No description provided for @changeScheduleWarningFallback.
  ///
  /// In en, this message translates to:
  /// **'This schedule has an additional consideration.'**
  String get changeScheduleWarningFallback;

  /// No description provided for @changeScheduleImpactMove.
  ///
  /// In en, this message translates to:
  /// **'A workout moves to another available day.'**
  String get changeScheduleImpactMove;

  /// No description provided for @changeScheduleImpactLongRunBackup.
  ///
  /// In en, this message translates to:
  /// **'A long run uses the backup day.'**
  String get changeScheduleImpactLongRunBackup;

  /// No description provided for @changeScheduleImpactShortenedForTimeCap.
  ///
  /// In en, this message translates to:
  /// **'A workout is shortened to fit a time limit.'**
  String get changeScheduleImpactShortenedForTimeCap;

  /// No description provided for @changeScheduleImpactRemovedForConstraints.
  ///
  /// In en, this message translates to:
  /// **'A workout becomes a rest day because of the new constraints.'**
  String get changeScheduleImpactRemovedForConstraints;

  /// No description provided for @changeScheduleImpactSplitForFrequency.
  ///
  /// In en, this message translates to:
  /// **'A workout is split to support your selected running days.'**
  String get changeScheduleImpactSplitForFrequency;

  /// No description provided for @changeScheduleImpactFallback.
  ///
  /// In en, this message translates to:
  /// **'A workout changes to fit the new schedule.'**
  String get changeScheduleImpactFallback;

  /// No description provided for @changeScheduleApplyNow.
  ///
  /// In en, this message translates to:
  /// **'Apply this week'**
  String get changeScheduleApplyNow;

  /// No description provided for @changeScheduleSchedule.
  ///
  /// In en, this message translates to:
  /// **'Schedule for next week'**
  String get changeScheduleSchedule;

  /// No description provided for @changeScheduleUndo.
  ///
  /// In en, this message translates to:
  /// **'Undo'**
  String get changeScheduleUndo;

  /// No description provided for @changeScheduleCancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel scheduled change'**
  String get changeScheduleCancel;

  /// No description provided for @changeScheduleActivateDue.
  ///
  /// In en, this message translates to:
  /// **'Activate schedule now'**
  String get changeScheduleActivateDue;

  /// No description provided for @changeScheduleDone.
  ///
  /// In en, this message translates to:
  /// **'Done'**
  String get changeScheduleDone;

  /// No description provided for @changeScheduleApplying.
  ///
  /// In en, this message translates to:
  /// **'Updating your schedule…'**
  String get changeScheduleApplying;

  /// No description provided for @changeScheduleApplyingAccept.
  ///
  /// In en, this message translates to:
  /// **'Applying your schedule changes…'**
  String get changeScheduleApplyingAccept;

  /// No description provided for @changeScheduleApplyingSchedule.
  ///
  /// In en, this message translates to:
  /// **'Scheduling your changes…'**
  String get changeScheduleApplyingSchedule;

  /// No description provided for @changeScheduleApplyingCancel.
  ///
  /// In en, this message translates to:
  /// **'Cancelling the scheduled change…'**
  String get changeScheduleApplyingCancel;

  /// No description provided for @changeScheduleApplyingActivate.
  ///
  /// In en, this message translates to:
  /// **'Activating your scheduled change…'**
  String get changeScheduleApplyingActivate;

  /// No description provided for @changeScheduleApplyingUndo.
  ///
  /// In en, this message translates to:
  /// **'Undoing your schedule change…'**
  String get changeScheduleApplyingUndo;

  /// No description provided for @changeScheduleAcceptedTitle.
  ///
  /// In en, this message translates to:
  /// **'Your schedule has been updated'**
  String get changeScheduleAcceptedTitle;

  /// No description provided for @changeScheduleAcceptedSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Your new schedule is active for this training week.'**
  String get changeScheduleAcceptedSubtitle;

  /// No description provided for @changeScheduleScheduledTitle.
  ///
  /// In en, this message translates to:
  /// **'Your schedule change is scheduled'**
  String get changeScheduleScheduledTitle;

  /// No description provided for @changeScheduleScheduledSubtitle.
  ///
  /// In en, this message translates to:
  /// **'This week stays the same. Your new schedule will take effect next week.'**
  String get changeScheduleScheduledSubtitle;

  /// No description provided for @changeScheduleScheduledDueSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Your scheduled change is ready to activate.'**
  String get changeScheduleScheduledDueSubtitle;

  /// No description provided for @changeScheduleScheduledFor.
  ///
  /// In en, this message translates to:
  /// **'Scheduled for {date}'**
  String changeScheduleScheduledFor(String date);

  /// No description provided for @changeSchedulePreviouslyScheduledFor.
  ///
  /// In en, this message translates to:
  /// **'Previously scheduled for {date}'**
  String changeSchedulePreviouslyScheduledFor(String date);

  /// No description provided for @changeScheduleCancelledTitle.
  ///
  /// In en, this message translates to:
  /// **'Scheduled change cancelled'**
  String get changeScheduleCancelledTitle;

  /// No description provided for @changeScheduleCancelledSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Your current schedule will stay in place.'**
  String get changeScheduleCancelledSubtitle;

  /// No description provided for @changeScheduleActivatedTitle.
  ///
  /// In en, this message translates to:
  /// **'Scheduled change activated'**
  String get changeScheduleActivatedTitle;

  /// No description provided for @changeScheduleActivatedSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Your new availability is now active.'**
  String get changeScheduleActivatedSubtitle;

  /// No description provided for @changeScheduleUndoneTitle.
  ///
  /// In en, this message translates to:
  /// **'Schedule change undone'**
  String get changeScheduleUndoneTitle;

  /// No description provided for @changeScheduleUndoneSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Your previous schedule has been restored.'**
  String get changeScheduleUndoneSubtitle;

  /// No description provided for @changeScheduleFailureTitle.
  ///
  /// In en, this message translates to:
  /// **'We could not update your schedule'**
  String get changeScheduleFailureTitle;

  /// No description provided for @changeScheduleErrorAuth.
  ///
  /// In en, this message translates to:
  /// **'Sign in again, then try changing your schedule.'**
  String get changeScheduleErrorAuth;

  /// No description provided for @changeScheduleErrorInvalidInput.
  ///
  /// In en, this message translates to:
  /// **'Check your schedule choices and try again.'**
  String get changeScheduleErrorInvalidInput;

  /// No description provided for @changeScheduleErrorTimeout.
  ///
  /// In en, this message translates to:
  /// **'The schedule request took too long. Return and try again.'**
  String get changeScheduleErrorTimeout;

  /// No description provided for @changeScheduleErrorStale.
  ///
  /// In en, this message translates to:
  /// **'Your plan changed while this request was open. Reload to use the latest plan.'**
  String get changeScheduleErrorStale;

  /// No description provided for @changeScheduleErrorExpired.
  ///
  /// In en, this message translates to:
  /// **'This schedule preview expired. Return to review and create a new preview.'**
  String get changeScheduleErrorExpired;

  /// No description provided for @changeScheduleErrorConflict.
  ///
  /// In en, this message translates to:
  /// **'This schedule change conflicts with your latest plan. Reload and review it again.'**
  String get changeScheduleErrorConflict;

  /// No description provided for @changeScheduleErrorParse.
  ///
  /// In en, this message translates to:
  /// **'We could not read the schedule response. Reload and try again.'**
  String get changeScheduleErrorParse;

  /// No description provided for @changeScheduleErrorGeneric.
  ///
  /// In en, this message translates to:
  /// **'Something went wrong while updating your schedule.'**
  String get changeScheduleErrorGeneric;

  /// No description provided for @changeScheduleReload.
  ///
  /// In en, this message translates to:
  /// **'Reload schedule'**
  String get changeScheduleReload;

  /// No description provided for @changeScheduleReturnToReview.
  ///
  /// In en, this message translates to:
  /// **'Return to review'**
  String get changeScheduleReturnToReview;

  /// No description provided for @changeScheduleReturnToScheduled.
  ///
  /// In en, this message translates to:
  /// **'Return to scheduled change'**
  String get changeScheduleReturnToScheduled;

  /// No description provided for @changeScheduleReturnToUpdated.
  ///
  /// In en, this message translates to:
  /// **'Return to updated schedule'**
  String get changeScheduleReturnToUpdated;

  /// No description provided for @changeScheduleRebased.
  ///
  /// In en, this message translates to:
  /// **'Your saved draft was updated to match the latest plan. Review it before continuing.'**
  String get changeScheduleRebased;

  /// No description provided for @changeScheduleComparisonTitle.
  ///
  /// In en, this message translates to:
  /// **'Schedule comparison'**
  String get changeScheduleComparisonTitle;

  /// No description provided for @changeScheduleComparisonCurrentWeek.
  ///
  /// In en, this message translates to:
  /// **'Current week'**
  String get changeScheduleComparisonCurrentWeek;

  /// No description provided for @changeScheduleComparisonUpdatedWeek.
  ///
  /// In en, this message translates to:
  /// **'Updated week'**
  String get changeScheduleComparisonUpdatedWeek;

  /// No description provided for @changeScheduleComparisonRest.
  ///
  /// In en, this message translates to:
  /// **'Rest'**
  String get changeScheduleComparisonRest;

  /// No description provided for @changeScheduleComparisonNoSession.
  ///
  /// In en, this message translates to:
  /// **'No session'**
  String get changeScheduleComparisonNoSession;

  /// No description provided for @changeScheduleComparisonLongRun.
  ///
  /// In en, this message translates to:
  /// **'Long run'**
  String get changeScheduleComparisonLongRun;

  /// No description provided for @changeScheduleComparisonDaySemantics.
  ///
  /// In en, this message translates to:
  /// **'{weekday}, {date}: {session}'**
  String changeScheduleComparisonDaySemantics(
    String weekday,
    String date,
    String session,
  );

  /// No description provided for @changeScheduleComparisonDurationMinutes.
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String changeScheduleComparisonDurationMinutes(String minutes);

  /// No description provided for @changeScheduleComparisonDurationHours.
  ///
  /// In en, this message translates to:
  /// **'{hours} hr'**
  String changeScheduleComparisonDurationHours(String hours);

  /// No description provided for @changeScheduleComparisonDurationHoursAndMinutes.
  ///
  /// In en, this message translates to:
  /// **'{hours} hr {minutes} min'**
  String changeScheduleComparisonDurationHoursAndMinutes(
    String hours,
    String minutes,
  );

  /// No description provided for @changeScheduleComparisonDistance.
  ///
  /// In en, this message translates to:
  /// **'{distance} {unit}'**
  String changeScheduleComparisonDistance(String distance, String unit);

  /// No description provided for @changeScheduleUpdatedPreferences.
  ///
  /// In en, this message translates to:
  /// **'Updated preferences'**
  String get changeScheduleUpdatedPreferences;

  /// No description provided for @changeScheduleUpdatedAvailability.
  ///
  /// In en, this message translates to:
  /// **'Available days: {days}'**
  String changeScheduleUpdatedAvailability(String days);

  /// No description provided for @changeScheduleUpdatedLongRun.
  ///
  /// In en, this message translates to:
  /// **'Long run: {day}'**
  String changeScheduleUpdatedLongRun(String day);

  /// No description provided for @changeScheduleUpdatedBackup.
  ///
  /// In en, this message translates to:
  /// **'Backup: {day}'**
  String changeScheduleUpdatedBackup(String day);

  /// No description provided for @changeScheduleUpdatedSameDay.
  ///
  /// In en, this message translates to:
  /// **'Run and strength: {preference}'**
  String changeScheduleUpdatedSameDay(String preference);

  /// No description provided for @changeScheduleUpdatedTimeCaps.
  ///
  /// In en, this message translates to:
  /// **'Time limits'**
  String get changeScheduleUpdatedTimeCaps;

  /// No description provided for @changeScheduleUpdatedTimeCap.
  ///
  /// In en, this message translates to:
  /// **'{day}: {cap}'**
  String changeScheduleUpdatedTimeCap(String day, String cap);

  /// No description provided for @changeScheduleComparisonSessionDetailSeparator.
  ///
  /// In en, this message translates to:
  /// **', '**
  String get changeScheduleComparisonSessionDetailSeparator;

  /// No description provided for @changeScheduleComparisonSessionListSeparator.
  ///
  /// In en, this message translates to:
  /// **'; '**
  String get changeScheduleComparisonSessionListSeparator;

  /// No description provided for @canonicalCopyTimeHours.
  ///
  /// In en, this message translates to:
  /// **'{hours} h'**
  String canonicalCopyTimeHours(int hours);

  /// No description provided for @canonicalCopyTimeHoursMinutes.
  ///
  /// In en, this message translates to:
  /// **'{hours} h {minutes} min'**
  String canonicalCopyTimeHoursMinutes(int hours, int minutes);

  /// No description provided for @canonicalCopyTimeHoursMinutesSeconds.
  ///
  /// In en, this message translates to:
  /// **'{hours} h {minutes} min {seconds} s'**
  String canonicalCopyTimeHoursMinutesSeconds(
    int hours,
    int minutes,
    int seconds,
  );

  /// No description provided for @canonicalCopyTimeMinutes.
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String canonicalCopyTimeMinutes(int minutes);

  /// No description provided for @canonicalCopyTimeMinutesSeconds.
  ///
  /// In en, this message translates to:
  /// **'{minutes} min {seconds} s'**
  String canonicalCopyTimeMinutesSeconds(int minutes, int seconds);

  /// No description provided for @canonicalCopyTimeSeconds.
  ///
  /// In en, this message translates to:
  /// **'{seconds} s'**
  String canonicalCopyTimeSeconds(int seconds);

  /// No description provided for @coachCueRestDay.
  ///
  /// In en, this message translates to:
  /// **'Rest today. Let recovery do its work.'**
  String get coachCueRestDay;

  /// No description provided for @coachCueCrossTraining.
  ///
  /// In en, this message translates to:
  /// **'Keep cross-training light and leave your legs fresh.'**
  String get coachCueCrossTraining;

  /// No description provided for @coachCueEasy.
  ///
  /// In en, this message translates to:
  /// **'Run {durationMinutes} min at an easy, conversational effort.'**
  String coachCueEasy(int durationMinutes);

  /// No description provided for @coachCueEasyWithStrides.
  ///
  /// In en, this message translates to:
  /// **'Run easy, then add {strideReps} × {strideSeconds}-second relaxed strides.'**
  String coachCueEasyWithStrides(int strideReps, int strideSeconds);

  /// No description provided for @coachCueRecovery.
  ///
  /// In en, this message translates to:
  /// **'Keep this {durationMinutes}-minute run very easy to absorb the work.'**
  String coachCueRecovery(int durationMinutes);

  /// No description provided for @coachCueLongRun.
  ///
  /// In en, this message translates to:
  /// **'Settle in for {durationMinutes} minutes at a patient, sustainable effort.'**
  String coachCueLongRun(int durationMinutes);

  /// No description provided for @coachCueShortLongRun.
  ///
  /// In en, this message translates to:
  /// **'Keep this shortened long run to {durationMinutes} minutes and finish fresh.'**
  String coachCueShortLongRun(int durationMinutes);

  /// No description provided for @coachCueProgression.
  ///
  /// In en, this message translates to:
  /// **'Build gradually across {durationMinutes} minutes; finish stronger, not strained.'**
  String coachCueProgression(int durationMinutes);

  /// No description provided for @coachCueTempo.
  ///
  /// In en, this message translates to:
  /// **'Hold a controlled, comfortably hard rhythm for {durationMinutes} minutes.'**
  String coachCueTempo(int durationMinutes);

  /// No description provided for @coachCueThreshold.
  ///
  /// In en, this message translates to:
  /// **'Stay strong and repeatable for {durationMinutes} minutes around threshold effort.'**
  String coachCueThreshold(int durationMinutes);

  /// No description provided for @coachCueIntervals.
  ///
  /// In en, this message translates to:
  /// **'{intervalReps} × {intervalRepDistanceMeters} with {intervalRecoverySeconds} s easy recovery. Keep each rep controlled.'**
  String coachCueIntervals(
    int intervalReps,
    String intervalRepDistanceMeters,
    int intervalRecoverySeconds,
  );

  /// No description provided for @coachCueHillRepeats.
  ///
  /// In en, this message translates to:
  /// **'Run {intervalReps} hill repeats with powerful, controlled form.'**
  String coachCueHillRepeats(int intervalReps);

  /// No description provided for @coachCueFartlek.
  ///
  /// In en, this message translates to:
  /// **'Use {durationMinutes} minutes of smooth surges; recover fully between changes of pace.'**
  String coachCueFartlek(int durationMinutes);

  /// No description provided for @coachCueRacePace.
  ///
  /// In en, this message translates to:
  /// **'Practice race rhythm for {durationMinutes} minutes while keeping form relaxed.'**
  String coachCueRacePace(int durationMinutes);

  /// No description provided for @coachCueSharpener.
  ///
  /// In en, this message translates to:
  /// **'{intervalReps} × {intervalRepDistanceMeters} to sharpen the legs; take {intervalRecoverySeconds} s easy recovery.'**
  String coachCueSharpener(
    int intervalReps,
    String intervalRepDistanceMeters,
    int intervalRecoverySeconds,
  );

  /// No description provided for @coachCueClubRun.
  ///
  /// In en, this message translates to:
  /// **'Treat the club run as today’s planned session and keep the effort appropriate.'**
  String get coachCueClubRun;

  /// No description provided for @coachCueProtectedClubRun.
  ///
  /// In en, this message translates to:
  /// **'Keep this protected club run within its planned effort; do not turn it into an extra hard day.'**
  String get coachCueProtectedClubRun;

  /// No description provided for @raceGuidanceRaceDayExecutionFiveK.
  ///
  /// In en, this message translates to:
  /// **'Start controlled for the first kilometer, then build into your 5K effort.'**
  String get raceGuidanceRaceDayExecutionFiveK;

  /// No description provided for @raceGuidanceRaceDayExecutionTenK.
  ///
  /// In en, this message translates to:
  /// **'Settle into controlled 10K rhythm early; race the final third with intent.'**
  String get raceGuidanceRaceDayExecutionTenK;

  /// No description provided for @raceGuidanceRaceDayExecutionHalfMarathon.
  ///
  /// In en, this message translates to:
  /// **'Run the opening miles patiently, then commit to your half-marathon rhythm.'**
  String get raceGuidanceRaceDayExecutionHalfMarathon;

  /// No description provided for @raceGuidanceRaceDayExecutionMarathon.
  ///
  /// In en, this message translates to:
  /// **'Protect the early miles, fuel on schedule, and let your marathon effort build late.'**
  String get raceGuidanceRaceDayExecutionMarathon;

  /// No description provided for @raceGuidanceRaceDayExecutionOther.
  ///
  /// In en, this message translates to:
  /// **'Start controlled, settle into rhythm, and finish with your strongest sustainable effort.'**
  String get raceGuidanceRaceDayExecutionOther;

  /// No description provided for @raceGuidanceWarmupFiveK.
  ///
  /// In en, this message translates to:
  /// **'Warm up for {warmupMinutes} min: easy jog, drills, then a few relaxed strides.'**
  String raceGuidanceWarmupFiveK(int warmupMinutes);

  /// No description provided for @raceGuidanceWarmupTenK.
  ///
  /// In en, this message translates to:
  /// **'Warm up for {warmupMinutes} min: easy jog and light strides to feel ready.'**
  String raceGuidanceWarmupTenK(int warmupMinutes);

  /// No description provided for @raceGuidanceWarmupHalfMarathon.
  ///
  /// In en, this message translates to:
  /// **'Warm up for {warmupMinutes} min: easy movement, mobility, and a few short pickups.'**
  String raceGuidanceWarmupHalfMarathon(int warmupMinutes);

  /// No description provided for @raceGuidanceWarmupMarathon.
  ///
  /// In en, this message translates to:
  /// **'Warm up for {warmupMinutes} min: stay easy and save energy for the race.'**
  String raceGuidanceWarmupMarathon(int warmupMinutes);

  /// No description provided for @raceGuidanceWarmupOther.
  ///
  /// In en, this message translates to:
  /// **'Warm up for {warmupMinutes} min: easy movement and a few controlled pickups.'**
  String raceGuidanceWarmupOther(int warmupMinutes);

  /// No description provided for @raceGuidanceTargetTime.
  ///
  /// In en, this message translates to:
  /// **'Aim for {primaryTargetSec}; {stretchTargetSec} is your stretch target.'**
  String raceGuidanceTargetTime(
    String primaryTargetSec,
    String stretchTargetSec,
  );

  /// No description provided for @raceGuidanceTargetTimePrimaryOnly.
  ///
  /// In en, this message translates to:
  /// **'Aim for {primaryTargetSec}.'**
  String raceGuidanceTargetTimePrimaryOnly(String primaryTargetSec);

  /// No description provided for @raceGuidanceTargetByEffort.
  ///
  /// In en, this message translates to:
  /// **'Race by effort: controlled early, steady through the middle, and stronger late.'**
  String get raceGuidanceTargetByEffort;

  /// No description provided for @raceGuidanceSplitEven.
  ///
  /// In en, this message translates to:
  /// **'Aim for even effort and even splits. Save a little for the last segment.'**
  String get raceGuidanceSplitEven;

  /// No description provided for @raceGuidanceSplitRolling.
  ///
  /// In en, this message translates to:
  /// **'Run the climbs by effort, recover smoothly on descents, and avoid chasing pace.'**
  String get raceGuidanceSplitRolling;

  /// No description provided for @raceGuidanceSplitHilly.
  ///
  /// In en, this message translates to:
  /// **'Stay patient uphill, use the descents with control, and race by effort.'**
  String get raceGuidanceSplitHilly;

  /// No description provided for @raceGuidanceSplitByEffort.
  ///
  /// In en, this message translates to:
  /// **'Run by effort: controlled early, steady through the middle, and stronger late.'**
  String get raceGuidanceSplitByEffort;

  /// No description provided for @raceGuidanceWhenToPressFiveK.
  ///
  /// In en, this message translates to:
  /// **'Begin to press after halfway if your form and breathing remain controlled.'**
  String get raceGuidanceWhenToPressFiveK;

  /// No description provided for @raceGuidanceWhenToPressTenK.
  ///
  /// In en, this message translates to:
  /// **'Assess at halfway, then press from the final third if you can stay composed.'**
  String get raceGuidanceWhenToPressTenK;

  /// No description provided for @raceGuidanceWhenToPressHalfMarathon.
  ///
  /// In en, this message translates to:
  /// **'Wait until the final 5 km before pressing, unless effort is clearly sustainable.'**
  String get raceGuidanceWhenToPressHalfMarathon;

  /// No description provided for @raceGuidanceWhenToPressMarathon.
  ///
  /// In en, this message translates to:
  /// **'Stay patient until late; only press after fueling and effort both remain under control.'**
  String get raceGuidanceWhenToPressMarathon;

  /// No description provided for @raceGuidanceWhenToPressOther.
  ///
  /// In en, this message translates to:
  /// **'Press only when your form is stable and the effort remains sustainable.'**
  String get raceGuidanceWhenToPressOther;

  /// No description provided for @raceGuidanceWhatToAvoidFiveK.
  ///
  /// In en, this message translates to:
  /// **'Avoid going out too fast or responding to every early surge.'**
  String get raceGuidanceWhatToAvoidFiveK;

  /// No description provided for @raceGuidanceWhatToAvoidTenK.
  ///
  /// In en, this message translates to:
  /// **'Avoid forcing pace in the opening kilometers; keep early effort controlled.'**
  String get raceGuidanceWhatToAvoidTenK;

  /// No description provided for @raceGuidanceWhatToAvoidHalfMarathon.
  ///
  /// In en, this message translates to:
  /// **'Avoid chasing pace on hills or spending energy before the final third.'**
  String get raceGuidanceWhatToAvoidHalfMarathon;

  /// No description provided for @raceGuidanceWhatToAvoidMarathon.
  ///
  /// In en, this message translates to:
  /// **'Avoid surging early, skipping fuel, or trying to bank time.'**
  String get raceGuidanceWhatToAvoidMarathon;

  /// No description provided for @raceGuidanceWhatToAvoidOther.
  ///
  /// In en, this message translates to:
  /// **'Avoid early surges and any effort you cannot sustain to the finish.'**
  String get raceGuidanceWhatToAvoidOther;

  /// No description provided for @raceGuidanceCoachingNotesFiveK.
  ///
  /// In en, this message translates to:
  /// **'Trust your speed: stay relaxed early and use your kick when it matters.'**
  String get raceGuidanceCoachingNotesFiveK;

  /// No description provided for @raceGuidanceCoachingNotesTenK.
  ///
  /// In en, this message translates to:
  /// **'Keep your rhythm simple: controlled early, committed late.'**
  String get raceGuidanceCoachingNotesTenK;

  /// No description provided for @raceGuidanceCoachingNotesHalfMarathon.
  ///
  /// In en, this message translates to:
  /// **'Be patient, fuel calmly, and let your durable rhythm carry you late.'**
  String get raceGuidanceCoachingNotesHalfMarathon;

  /// No description provided for @raceGuidanceCoachingNotesMarathon.
  ///
  /// In en, this message translates to:
  /// **'Respect the distance: fuel, stay patient, and make decisions late.'**
  String get raceGuidanceCoachingNotesMarathon;

  /// No description provided for @raceGuidanceCoachingNotesOther.
  ///
  /// In en, this message translates to:
  /// **'Trust the plan, stay composed, and adjust only for what the course gives you.'**
  String get raceGuidanceCoachingNotesOther;

  /// No description provided for @raceGuidanceSleepNotes.
  ///
  /// In en, this message translates to:
  /// **'Prioritize a calm routine and a full night of sleep before race day.'**
  String get raceGuidanceSleepNotes;

  /// No description provided for @raceGuidanceFuelingFiveK.
  ///
  /// In en, this message translates to:
  /// **'Fuel normally before the start; no mid-race fueling is needed.'**
  String get raceGuidanceFuelingFiveK;

  /// No description provided for @raceGuidanceFuelingTenK.
  ///
  /// In en, this message translates to:
  /// **'Fuel normally before the start; focus on a familiar pre-race meal.'**
  String get raceGuidanceFuelingTenK;

  /// No description provided for @raceGuidanceFuelingHalfMarathon.
  ///
  /// In en, this message translates to:
  /// **'Take fuel every {fuelingIntervalMinutes} min and use the plan you practiced.'**
  String raceGuidanceFuelingHalfMarathon(int fuelingIntervalMinutes);

  /// No description provided for @raceGuidanceFuelingMarathon.
  ///
  /// In en, this message translates to:
  /// **'Begin fueling early, then take fuel every {fuelingIntervalMinutes} min.'**
  String raceGuidanceFuelingMarathon(int fuelingIntervalMinutes);

  /// No description provided for @raceGuidanceFuelingOther.
  ///
  /// In en, this message translates to:
  /// **'Take fuel every {fuelingIntervalMinutes} min if your practiced race plan calls for it.'**
  String raceGuidanceFuelingOther(int fuelingIntervalMinutes);

  /// No description provided for @raceGuidanceHydrationFlat.
  ///
  /// In en, this message translates to:
  /// **'Sip to thirst and take regular small drinks at aid stations.'**
  String get raceGuidanceHydrationFlat;

  /// No description provided for @raceGuidanceHydrationRolling.
  ///
  /// In en, this message translates to:
  /// **'Take small drinks consistently, especially before longer climbs.'**
  String get raceGuidanceHydrationRolling;

  /// No description provided for @raceGuidanceHydrationHilly.
  ///
  /// In en, this message translates to:
  /// **'Drink early and consistently; climbs can make dehydration feel worse.'**
  String get raceGuidanceHydrationHilly;

  /// No description provided for @raceGuidanceHydrationUnknown.
  ///
  /// In en, this message translates to:
  /// **'Use your practiced hydration plan and adjust for conditions.'**
  String get raceGuidanceHydrationUnknown;

  /// No description provided for @raceGuidanceTaperFiveK.
  ///
  /// In en, this message translates to:
  /// **'Keep the taper light: short easy runs, relaxed strides, and plenty of sleep.'**
  String get raceGuidanceTaperFiveK;

  /// No description provided for @raceGuidanceTaperTenK.
  ///
  /// In en, this message translates to:
  /// **'Reduce volume, keep a little rhythm, and arrive eager to race.'**
  String get raceGuidanceTaperTenK;

  /// No description provided for @raceGuidanceTaperHalfMarathon.
  ///
  /// In en, this message translates to:
  /// **'Protect fresh legs: reduce volume, keep routines calm, and prioritize sleep.'**
  String get raceGuidanceTaperHalfMarathon;

  /// No description provided for @raceGuidanceTaperMarathon.
  ///
  /// In en, this message translates to:
  /// **'Keep the taper conservative: protect sleep, fuel well, and avoid extra fatigue.'**
  String get raceGuidanceTaperMarathon;

  /// No description provided for @raceGuidanceTaperOther.
  ///
  /// In en, this message translates to:
  /// **'Reduce unnecessary fatigue and keep race-week routines simple.'**
  String get raceGuidanceTaperOther;

  /// No description provided for @raceGuidanceWeatherCourseFlat.
  ///
  /// In en, this message translates to:
  /// **'Check the forecast, dress for the conditions, and use the flat course to hold steady effort.'**
  String get raceGuidanceWeatherCourseFlat;

  /// No description provided for @raceGuidanceWeatherCourseRolling.
  ///
  /// In en, this message translates to:
  /// **'Check the forecast and let effort—not pace—guide the hills.'**
  String get raceGuidanceWeatherCourseRolling;

  /// No description provided for @raceGuidanceWeatherCourseHilly.
  ///
  /// In en, this message translates to:
  /// **'Study the climbs and descents, then plan effort rather than chasing pace.'**
  String get raceGuidanceWeatherCourseHilly;

  /// No description provided for @raceGuidanceWeatherCourseUnknown.
  ///
  /// In en, this message translates to:
  /// **'Check the forecast and course details, then adjust effort on race day.'**
  String get raceGuidanceWeatherCourseUnknown;
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['en', 'es'].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'en':
      return AppLocalizationsEn();
    case 'es':
      return AppLocalizationsEs();
  }

  throw FlutterError(
    'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
