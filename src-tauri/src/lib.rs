use tauri::{
    menu::{MenuBuilder, MenuItemBuilder},
    tray::TrayIconBuilder,
    LogicalPosition,
    Manager,
};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            // Position the main window at the bottom center of the screen
            if let Some(window) = app.get_webview_window("main") {
                if let Some(monitor) = window.primary_monitor().unwrap_or(None) {
                    let monitor_size = monitor.size();
                    let monitor_pos = monitor.position();
                    let window_width = 200.0;
                    let window_height = 200.0;

                    let x = monitor_pos.x + (monitor_size.width as i32 / 2) - (window_width as i32 / 2);
                    let y = monitor_pos.y + monitor_size.height as i32 - window_height as i32 - 50;

                    println!("Monitor size: {}x{}", monitor_size.width, monitor_size.height);
                    println!("Monitor position: {}, {}", monitor_pos.x, monitor_pos.y);
                    println!("Setting window position to: {}, {}", x, y);

                    // Hide window, set position, then show
                    let _ = window.hide();
                    let _ = window.set_position(LogicalPosition::new(x, y));
                    let _ = window.show();
                } else {
                    println!("No monitor found, using default position");
                    let _ = window.hide();
                    let _ = window.set_position(LogicalPosition::new(860, 780));
                    let _ = window.show();
                }
            }

            // Create tray icon menu
            let show_item = MenuItemBuilder::with_id("show", "显示宠物").build(app)?;
            let quit_item = MenuItemBuilder::with_id("quit", "退出").build(app)?;
            let menu = MenuBuilder::new(app)
                .item(&show_item)
                .item(&quit_item)
                .build()?;

            // Create tray icon
            let _tray = TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .menu(&menu)
                .tooltip("Desktop Pet")
                .on_menu_event(move |app, event| {
                    match event.id.as_ref() {
                        "show" => {
                            if let Some(window) = app.get_webview_window("main") {
                                let _ = window.show();
                                let _ = window.set_focus();
                            }
                        }
                        "quit" => {
                            app.exit(0);
                        }
                        _ => {}
                    }
                })
                .build(app)?;

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
