const { execSync } = require('child_process');

const scripts = [
  'build_index_page.js',
  'build_topic1.js',
  'build_tutorial1_1.js',
  'build_tutorial2_1.js',
  'build_tutorial3_1.js',
  'build_tutorial4_1.js',
  'build_topic2.js',
  'build_topic3.js',
  'build_topic4.js',
  'build_topic5.js',
  'build_diagnostic.js',
  'build_diagnostic_analytics.js',
  'build_topic_diagnostics.js',
  'build_student_achievements.js',
  'build_calculator_guide.js',
  'build_circuits_lab.js',
  'build_glossary.js',
  'build_login.js',
  'build_dashboard.js',
  'build_student_analytics.js',
  'build_slides.js',
  'build_search_index.js',
  'build_fallback_files.js'
];

for (const s of scripts) {
  console.log(`Running ${s}...`);
  execSync(`node "${s}"`, { stdio: 'inherit', cwd: __dirname });
}
console.log('\nAll DJJ20263 Interactive Learning Course files built successfully!');
